import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { grantDemoMandate, getDemoMandates } from "@/lib/demo/store";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { appendAuditLog } from "@/lib/security/auditChain";
import { verifyUserAssertion } from "@/lib/auth/assert";

const SCOPES = ["GLOBAL", "ENTITY", "BILLER", "PAYROLL_W2_1099", "ANNUAL_PROFIT_BONUS", "CONTRACT_LEDGER"] as const;

export async function GET(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    if (guarded.session.demo || isDemoMode()) {
      return NextResponse.json({ mandates: getDemoMandates(), demo: true });
    }
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const mandates = await prisma.authorityMandate.findMany({
      where: { userId: guarded.session.userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ mandates });
  } catch (error) {
    return failClosed(error);
  }
}

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const body = (await request.json()) as {
      scopeType?: (typeof SCOPES)[number];
      entityId?: string;
      entityName?: string;
      biometricSignature?: string;
      webauthnResponse?: { id?: string };
      expiresAt?: string;
    };
    if (!body.scopeType || !SCOPES.includes(body.scopeType)) {
      return jsonError("A valid scopeType is required.");
    }
    if (guarded.session.demo || isDemoMode()) {
      const mandate = grantDemoMandate(body.scopeType, body.entityName || "Demo entity");
      return NextResponse.json({
        mandate,
        demo: true,
        notice: "Demo mandate recorded in memory only. No vault access was granted.",
      });
    }
    if (!body.webauthnResponse) {
      return jsonError("WebAuthn biometric signature is required to grant an AuthorityMandate.");
    }
    const signature = await verifyUserAssertion({
      userId: guarded.session.userId,
      response: body.webauthnResponse,
    });
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const mandate = await prisma.authorityMandate.create({
      data: {
        userId: guarded.session.userId,
        entityId: body.entityId,
        scopeType: body.scopeType,
        biometricSignature: signature,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
      },
    });
    await appendAuditLog({
      userId: guarded.session.userId,
      entityId: body.entityId,
      action: "authority.grant",
      payload: { mandateId: mandate.id, scopeType: mandate.scopeType },
    });
    return NextResponse.json({ mandate });
  } catch (error) {
    return failClosed(error);
  }
}
