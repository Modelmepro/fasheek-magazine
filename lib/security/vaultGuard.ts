import { DecryptCommand, EncryptCommand, KMSClient } from "@aws-sdk/client-kms";
import { createClient } from "@1password/sdk";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";
import { getPrismaIfConfigured } from "@/lib/prisma";

export interface VaultContext {
  userId: string;
  entityId: string;
  mandateId: string;
}

function kmsClient(): KMSClient {
  const env = requireEnv(["AWS_REGION", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_KMS_KEY_ID"]);
  return new KMSClient({
    region: env.AWS_REGION,
    credentials: {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

function encryptionContext(ctx: VaultContext): Record<string, string> {
  return {
    userId: ctx.userId,
    entityId: ctx.entityId,
    mandateId: ctx.mandateId,
  };
}

export function zeroize(buffer: Buffer | Uint8Array | null | undefined): void {
  if (!buffer) return;
  buffer.fill(0);
}

export function secretBufferFromString(value: string): Buffer {
  return Buffer.from(value, "utf8");
}

export async function encryptSecret(plaintext: string, ctx: VaultContext): Promise<string> {
  const buffer = secretBufferFromString(plaintext);
  try {
    return await encryptBuffer(buffer, ctx);
  } finally {
    zeroize(buffer);
  }
}

export async function encryptBuffer(plaintext: Buffer, ctx: VaultContext): Promise<string> {
  if (isDemoMode()) {
    throw new ConfigurationError(
      "Demo mode never encrypts or stores live vault material. Set AWS KMS keys and disable DEMO_MODE.",
    );
  }
  const env = requireEnv(["AWS_KMS_KEY_ID"]);
  const client = kmsClient();
  const result = await client.send(
    new EncryptCommand({
      KeyId: env.AWS_KMS_KEY_ID,
      Plaintext: plaintext,
      EncryptionContext: encryptionContext(ctx),
    }),
  );
  if (!result.CiphertextBlob) {
    throw new Error("KMS encrypt returned no ciphertext.");
  }
  return Buffer.from(result.CiphertextBlob).toString("base64");
}

export async function decryptSecret(ciphertextB64: string, ctx: VaultContext): Promise<Buffer> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never decrypts vault secrets.");
  }
  await assertActiveBiometricMandate(ctx);
  const client = kmsClient();
  const result = await client.send(
    new DecryptCommand({
      CiphertextBlob: Buffer.from(ciphertextB64, "base64"),
      EncryptionContext: encryptionContext(ctx),
    }),
  );
  if (!result.Plaintext) {
    throw new Error("KMS decrypt returned no plaintext.");
  }
  return Buffer.from(result.Plaintext);
}

export async function assertActiveBiometricMandate(ctx: VaultContext): Promise<void> {
  const prisma = getPrismaIfConfigured();
  if (!prisma) {
    throw new ConfigurationError("Vault decrypt requires a live database and an active AuthorityMandate.");
  }
  const mandate = await prisma.authorityMandate.findUnique({ where: { id: ctx.mandateId } });
  if (
    !mandate ||
    !mandate.isActive ||
    mandate.revokedAt ||
    mandate.expiresAt.getTime() <= Date.now() ||
    !mandate.biometricSignature ||
    mandate.userId !== ctx.userId
  ) {
    throw new Error("Vault decrypt refused: no active, unexpired AuthorityMandate with a biometric signature.");
  }
}

export async function findActiveMandate(params: {
  userId: string;
  entityId?: string;
  billerId?: string;
  scopes: Array<"GLOBAL" | "ENTITY" | "BILLER" | "PAYROLL_W2_1099" | "ANNUAL_PROFIT_BONUS" | "CONTRACT_LEDGER">;
}): Promise<{ id: string }> {
  const prisma = getPrismaIfConfigured();
  if (!prisma) {
    throw new ConfigurationError("Mandate lookup requires a live database.");
  }
  const mandate = await prisma.authorityMandate.findFirst({
    where: {
      userId: params.userId,
      isActive: true,
      revokedAt: null,
      expiresAt: { gt: new Date() },
      biometricSignature: { not: "" },
      scopeType: { in: params.scopes },
      OR: [
        { scopeType: "GLOBAL" },
        { entityId: params.entityId ?? undefined },
        { billerId: params.billerId ?? undefined },
      ],
    },
    orderBy: { signedAt: "desc" },
  });
  if (!mandate) {
    throw new Error("No active biometric AuthorityMandate covers this action.");
  }
  return { id: mandate.id };
}

export async function resolveVaultReference(
  encryptedOpRef: string,
  ctx: VaultContext,
  execute: (secret: Buffer) => Promise<void>,
): Promise<void> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never decrypts vault secrets or calls 1Password.");
  }
  requireEnv(["OP_SERVICE_ACCOUNT_TOKEN"]);
  const plaintext = await decryptSecret(encryptedOpRef, ctx);
  let resolved: Buffer | null = null;
  try {
    const client = await createClient({
      auth: process.env.OP_SERVICE_ACCOUNT_TOKEN as string,
      integrationName: "Veri Clearance",
      integrationVersion: "1.0.0",
    });
    const resolvedSecret = await client.secrets.resolve(plaintext.toString("utf8"));
    resolved = secretBufferFromString(resolvedSecret);
    await execute(resolved);
  } finally {
    zeroize(plaintext);
    zeroize(resolved);
  }
}

export async function withDecryptedSecret<T>(
  ciphertextB64: string,
  ctx: VaultContext,
  execute: (secret: Buffer) => Promise<T>,
): Promise<T> {
  const plaintext = await decryptSecret(ciphertextB64, ctx);
  try {
    return await execute(plaintext);
  } finally {
    zeroize(plaintext);
  }
}

function providerEncryptionContext(entityId: string, purpose: string): Record<string, string> {
  return { entityId, purpose };
}

export async function encryptProviderSecret(
  plaintext: string,
  entityId: string,
  purpose: string,
): Promise<string> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never encrypts or stores live provider tokens.");
  }
  const env = requireEnv(["AWS_KMS_KEY_ID"]);
  const buffer = secretBufferFromString(plaintext);
  try {
    const client = kmsClient();
    const result = await client.send(
      new EncryptCommand({
        KeyId: env.AWS_KMS_KEY_ID,
        Plaintext: buffer,
        EncryptionContext: providerEncryptionContext(entityId, purpose),
      }),
    );
    if (!result.CiphertextBlob) {
      throw new Error("KMS encrypt returned no ciphertext.");
    }
    return Buffer.from(result.CiphertextBlob).toString("base64");
  } finally {
    zeroize(buffer);
  }
}

export async function withDecryptedProviderSecret<T>(
  ciphertextB64: string,
  entityId: string,
  purpose: string,
  execute: (secret: Buffer) => Promise<T>,
): Promise<T> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never decrypts provider tokens.");
  }
  const client = kmsClient();
  const result = await client.send(
    new DecryptCommand({
      CiphertextBlob: Buffer.from(ciphertextB64, "base64"),
      EncryptionContext: providerEncryptionContext(entityId, purpose),
    }),
  );
  if (!result.Plaintext) {
    throw new Error("KMS decrypt returned no plaintext.");
  }
  const plaintext = Buffer.from(result.Plaintext);
  try {
    return await execute(plaintext);
  } finally {
    zeroize(plaintext);
  }
}
