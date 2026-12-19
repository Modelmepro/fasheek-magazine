import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { loadWorkspace } from "@/lib/workspace";
import { scheduleC, scheduleE } from "@/lib/taxes/schedule";

export async function GET(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const workspace = await loadWorkspace();
    if (!workspace) return jsonError("Workspace unavailable.", 404);
    const c = scheduleC({
      grossReceipts: workspace.metrics.revenue,
      expenses: workspace.metrics.operatingBills,
      contractorLabor: workspace.metrics.spend1099,
    });
    const e = scheduleE({ rentsReceived: 91000, expenses: 27400 });
    const csv = [
      "form,metric,amount",
      `Schedule C,grossReceipts,${c.grossReceipts}`,
      `Schedule C,netProfit,${c.netProfit}`,
      `Schedule E,netIncome,${e.netIncome}`,
    ].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=veri-clearance-tax-export.csv",
      },
    });
  } catch (error) {
    return failClosed(error);
  }
}
