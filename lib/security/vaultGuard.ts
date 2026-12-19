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

export async function encryptSecret(plaintext: string, ctx: VaultContext): Promise<string> {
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
      Plaintext: Buffer.from(plaintext, "utf8"),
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

export function zeroize(buffer: Buffer | string): void {
  if (typeof buffer === "string") {
    return;
  }
  buffer.fill(0);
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

export async function resolveVaultReference(
  encryptedOpRef: string,
  ctx: VaultContext,
  execute: (secret: string) => Promise<void>,
): Promise<void> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never decrypts vault secrets or calls 1Password.");
  }
  requireEnv(["OP_SERVICE_ACCOUNT_TOKEN"]);
  const plaintext = await decryptSecret(encryptedOpRef, ctx);
  let secret = plaintext.toString("utf8");
  try {
    const client = await createClient({
      auth: process.env.OP_SERVICE_ACCOUNT_TOKEN as string,
      integrationName: "Veri Clearance",
      integrationVersion: "1.0.0",
    });
    const resolved = await client.secrets.resolve(secret);
    await execute(resolved);
    secret = "";
  } finally {
    plaintext.fill(0);
    secret = "";
  }
}
