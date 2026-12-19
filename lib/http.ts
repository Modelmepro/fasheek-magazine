import { NextResponse } from "next/server";
import { ConfigurationError } from "@/lib/config";
import { WebhookVerificationError } from "@/lib/webhooks/verify";

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function failClosed(error: unknown) {
  if (error instanceof ConfigurationError) {
    return NextResponse.json(
      {
        error: error.message,
        missing: error.missing,
        failClosed: true,
      },
      { status: 503 },
    );
  }
  if (error instanceof WebhookVerificationError) {
    return NextResponse.json({ error: error.message, failClosed: true }, { status: error.status });
  }
  const message = error instanceof Error ? error.message : "Unexpected error";
  return NextResponse.json({ error: message, failClosed: true }, { status: 500 });
}

export function money(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}
