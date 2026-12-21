import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ConfigurationError, isDemoMode, optionalEnv, requireEnv, supabaseUrl } from "@/lib/config";
import { encryptBuffer, type VaultContext } from "@/lib/security/vaultGuard";

export const CONTRACTS_VAULT_BUCKET = "veri-contracts-vault";

function requireLiveStorage(): { url: string; serviceRoleKey: string } {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never stores live contract PDFs.");
  }
  const env = requireEnv(["SUPABASE_SERVICE_ROLE_KEY"]);
  const url = supabaseUrl();
  if (!url) {
    throw new ConfigurationError(
      "Veri Clearance is missing required configuration: SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL. Live provider calls fail closed until these values are set.",
      ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"],
    );
  }
  return { url, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY };
}

export function createContractsStorageClient(): SupabaseClient {
  const env = requireLiveStorage();
  return createClient(env.url, env.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function ensureContractsVaultBucket(client = createContractsStorageClient()): Promise<void> {
  const existing = await client.storage.getBucket(CONTRACTS_VAULT_BUCKET);
  if (existing.data) {
    if (existing.data.public) {
      throw new Error("Contract vault bucket must stay private.");
    }
    return;
  }
  const created = await client.storage.createBucket(CONTRACTS_VAULT_BUCKET, { public: false });
  if (created.error && !/already exists/i.test(created.error.message)) {
    throw new Error(`Unable to create private contract vault bucket: ${created.error.message}`);
  }
}

export async function uploadContractPdfToVault(params: {
  buffer: Buffer;
  userId: string;
  entityId: string;
}): Promise<string> {
  const client = createContractsStorageClient();
  await ensureContractsVaultBucket(client);
  const objectPath = `${params.userId}/${params.entityId}/${crypto.randomUUID()}.pdf`;
  const uploaded = await client.storage.from(CONTRACTS_VAULT_BUCKET).upload(objectPath, params.buffer, {
    contentType: "application/pdf",
    upsert: false,
  });
  if (uploaded.error) {
    throw new Error(`Supabase Storage upload failed closed: ${uploaded.error.message}`);
  }
  return `${CONTRACTS_VAULT_BUCKET}/${objectPath}`;
}

export async function storeEncryptedContractPdf(params: {
  buffer: Buffer;
  hash: string;
  userId: string;
  entityId: string;
  mandateId: string;
}): Promise<string> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never stores live contract PDFs.");
  }
  const env = requireEnv(["SUPABASE_SERVICE_ROLE_KEY"]);
  const url = supabaseUrl();
  if (!url) {
    throw new ConfigurationError(
      "Veri Clearance is missing required configuration: SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL. Live provider calls fail closed until these values are set.",
      ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"],
    );
  }
  const bucket = optionalEnv("SUPABASE_CONTRACTS_BUCKET") || CONTRACTS_VAULT_BUCKET;
  const ctx: VaultContext = {
    userId: params.userId,
    entityId: params.entityId,
    mandateId: params.mandateId,
  };
  const ciphertext = await encryptBuffer(params.buffer, ctx);
  const path = `${params.userId}/${params.entityId}/${params.hash}.pdf.kms`;
  const response = await fetch(`${url}/storage/v1/object/${bucket}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/octet-stream",
      "x-upsert": "true",
    },
    body: ciphertext,
  });
  if (!response.ok) {
    throw new Error(`Supabase Storage upload failed closed with status ${response.status}.`);
  }
  return path;
}
