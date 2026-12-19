import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { hashPdf, parseContractPdf } from "@/lib/contracts/parse";
import { isDemoMode } from "@/lib/config";
import { getDemoContracts } from "@/lib/demo/store";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const form = await request.formData();
    const file = form.get("file");
    const startDate = String(form.get("startDate") || "2025-03-01");
    if (!(file instanceof File)) return jsonError("A PDF file is required.");
    const buffer = Buffer.from(await file.arrayBuffer());
    const hash = hashPdf(buffer);
    const extracted = await parseContractPdf({ buffer, startDate: new Date(startDate) });
    if (guarded.session.demo || isDemoMode()) {
      return NextResponse.json({
        demo: true,
        contractFileHash: hash,
        extracted,
        notice: "Demo extraction is labeled sample data. Nothing is scheduled until a live confirm with provider keys.",
        existing: getDemoContracts(),
      });
    }
    return NextResponse.json({
      contractFileHash: hash,
      extracted,
      status: "PENDING_EMPLOYER_CONFIRMATION",
    });
  } catch (error) {
    return failClosed(error);
  }
}
