import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { revokeDemoMandate } from "@/lib/demo/store";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { appendAuditLog } from "@/lib/security/auditChain";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { biometricSignature?: string };
    if (!body.biometricSignature && !(guarded.session.demo || isDemoMode())) {
      return jsonError("Biometric signature is required to revoke an AuthorityMandate.");
    }
    if (guarded.session.demo || isDemoMode()) {
      const mandate = revokeDemoMandate(id);
      if (!mandate) return jsonError("Mandate not found.", 404);
      return NextResponse.json({ mandate, demo: true });
    }
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const mandate = await prisma.authorityMandate.update({
      where: { id },
      data: { isActive: false, revokedAt: new Date() },
    });
    await appendAuditLog({
      userId: guarded.session.userId,
      action: "authority.revoke",
      payload: { mandateId: id },
    });
    return NextResponse.json({ mandate });
  } catch (error) {
    return failClosed(error);
  }
}
