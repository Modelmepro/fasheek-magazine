import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { demoMetrics, deterministicCfoAnswer, narrateCfoAnswer } from "@/lib/cfo/query";
import { loadWorkspace } from "@/lib/workspace";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const body = (await request.json()) as { query?: string };
    if (!body.query) return jsonError("query is required.");
    const workspace = await loadWorkspace();
    const metrics = workspace?.metrics ?? demoMetrics();
    const deterministic = deterministicCfoAnswer(body.query, metrics);
    const answer = await narrateCfoAnswer(body.query, deterministic);
    return NextResponse.json({ metrics, answer });
  } catch (error) {
    return failClosed(error);
  }
}
