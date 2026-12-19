import { randomBytes } from "crypto";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { ConfigurationError, isDemoMode } from "@/lib/config";

const memoryNonces = new Map<string, { purpose: string; expiresAt: number; consumed: boolean }>();

export function createNonceValue(): string {
  return randomBytes(24).toString("hex");
}

export async function issueNonce(purpose: string, ttlMs = 60_000): Promise<string> {
  const id = createNonceValue();
  const expiresAt = new Date(Date.now() + ttlMs);
  const prisma = getPrismaIfConfigured();

  if (!prisma) {
    if (!isDemoMode()) {
      throw new ConfigurationError("Nonce store requires DATABASE_URL or DEMO_MODE=true.");
    }
    memoryNonces.set(id, { purpose, expiresAt: expiresAt.getTime(), consumed: false });
    return id;
  }

  await prisma.requestNonce.create({
    data: { id, purpose, expiresAt },
  });
  return id;
}

export async function consumeNonce(id: string, purpose: string): Promise<boolean> {
  const prisma = getPrismaIfConfigured();
  const now = Date.now();

  if (!prisma) {
    const record = memoryNonces.get(id);
    if (!record || record.consumed || record.purpose !== purpose || record.expiresAt < now) {
      return false;
    }
    record.consumed = true;
    return true;
  }

  const record = await prisma.requestNonce.findUnique({ where: { id } });
  if (!record || record.consumedAt || record.purpose !== purpose || record.expiresAt.getTime() < now) {
    return false;
  }
  await prisma.requestNonce.update({
    where: { id },
    data: { consumedAt: new Date() },
  });
  return true;
}
