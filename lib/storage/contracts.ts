import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";
import { encryptBuffer, type VaultContext } from "@/lib/security/vaultGuard";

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
  const env = requireEnv(["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_CONTRACTS_BUCKET"]);
  const ctx: VaultContext = {
    userId: params.userId,
    entityId: params.entityId,
    mandateId: params.mandateId,
  };
  const ciphertext = await encryptBuffer(params.buffer, ctx);
  const path = `${params.userId}/${params.entityId}/${params.hash}.pdf.kms`;
  const response = await fetch(
    `${env.SUPABASE_URL}/storage/v1/object/${env.SUPABASE_CONTRACTS_BUCKET}/${path}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/octet-stream",
        "x-upsert": "true",
      },
      body: ciphertext,
    },
  );
  if (!response.ok) {
    throw new Error(`Supabase Storage upload failed closed with status ${response.status}.`);
  }
  return path;
}
