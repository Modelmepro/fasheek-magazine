import { createHash } from "crypto";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { isDemoMode } from "@/lib/config";

export const GENESIS_HASH = "0".repeat(64);

export function hashAuditEntry(prevHash: string, payload: unknown, createdAt: string): string {
  return createHash("sha256")
    .update(`${prevHash}|${createdAt}|${JSON.stringify(payload)}`)
    .digest("hex");
}

export async function appendAuditLog(input: {
  userId?: string;
  entityId?: string;
  action: string;
  payload: Record<string, unknown>;
}): Promise<{ prevHash: string; entryHash: string }> {
  const prisma = getPrismaIfConfigured();
  const createdAt = new Date().toISOString();

  if (!prisma) {
    if (!isDemoMode()) {
      throw new Error("Audit chain requires a configured database.");
    }
    const prevHash = GENESIS_HASH;
    return { prevHash, entryHash: hashAuditEntry(prevHash, input.payload, createdAt) };
  }

  const last = await prisma.auditLog.findFirst({
    orderBy: { createdAt: "desc" },
    select: { entryHash: true },
  });
  const prevHash = last?.entryHash ?? GENESIS_HASH;
  const entryHash = hashAuditEntry(prevHash, { action: input.action, ...input.payload }, createdAt);

  await prisma.auditLog.create({
    data: {
      userId: input.userId,
      entityId: input.entityId,
      action: input.action,
      payloadJson: input.payload as object,
      prevHash,
      entryHash,
    },
  });

  return { prevHash, entryHash };
}

export function verifyAuditChain(
  entries: Array<{ prevHash: string; entryHash: string; action: string; payloadJson: unknown; createdAt: Date }>,
): boolean {
  let expectedPrev = GENESIS_HASH;
  for (const entry of entries) {
    if (entry.prevHash !== expectedPrev) return false;
    const recomputed = hashAuditEntry(
      entry.prevHash,
      { action: entry.action, ...(entry.payloadJson as Record<string, unknown>) },
      entry.createdAt.toISOString(),
    );
    if (recomputed !== entry.entryHash) return false;
    expectedPrev = entry.entryHash;
  }
  return true;
}
