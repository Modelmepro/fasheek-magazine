import { Resend } from "resend";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";
import { contractVerifiedReceipt } from "@/lib/notifications/brand";
import { money } from "@/lib/http";

export interface TransparencyPayload {
  employerEmail: string;
  employeeEmail: string;
  employeeName: string;
  entityName: string;
  basePay: number;
  obligations: Array<{ description: string; amount: number; dueDate: string; quotedClauseText: string }>;
}

export function renderContractLedgerSummary(payload: TransparencyPayload): string {
  const lines = payload.obligations.map(
    (item) =>
      `- ${item.description}: ${money(item.amount)} on ${item.dueDate}. Clause: "${item.quotedClauseText}"`,
  );
  return [
    `Veri Clearance Contract Ledger Summary`,
    `Entity: ${payload.entityName}`,
    `Worker: ${payload.employeeName}`,
    `Verified base pay: ${money(payload.basePay)}`,
    ...lines,
  ].join("\n");
}

export async function sendDualTransparencyReceipts(payload: TransparencyPayload): Promise<void> {
  if (isDemoMode()) {
    throw new ConfigurationError(
      "Demo mode never sends live email. Dual-sided receipts require RESEND_API_KEY and DEMO_MODE=false.",
    );
  }
  const env = requireEnv(["RESEND_API_KEY", "RESEND_FROM_EMAIL"]);
  const resend = new Resend(env.RESEND_API_KEY);
  const body = renderContractLedgerSummary(payload);
  const subject = contractVerifiedReceipt({
    description: "Contract Ledger Verified",
    amount: payload.obligations[0]?.amount ?? payload.basePay,
    employeeName: payload.employeeName,
    date: payload.obligations[0]?.dueDate ?? "the scheduled date",
  });

  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: payload.employerEmail,
    subject,
    text: body,
  });
  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: payload.employeeEmail,
    subject,
    text: body,
  });
}
