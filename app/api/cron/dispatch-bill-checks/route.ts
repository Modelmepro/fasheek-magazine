import { NextResponse } from "next/server";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode, requireEnv } from "@/lib/config";
import { getQstash } from "@/lib/qstash";
import { appUrl } from "@/lib/config";

export async function POST(request: Request) {
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode never dispatches live bill-check jobs.", 403);
    }
    const env = requireEnv(["CRON_SECRET"]);
    if (request.headers.get("authorization") !== `Bearer ${env.CRON_SECRET}`) {
      return jsonError("Unauthorized cron.", 401);
    }
    const qstash = getQstash();
    const result = await qstash.publishJSON({
      url: `${appUrl()}/api/worker/execute-payday-run`,
      body: { reason: "scheduled-bill-check" },
    });
    return NextResponse.json({ queued: true, result });
  } catch (error) {
    return failClosed(error);
  }
}
