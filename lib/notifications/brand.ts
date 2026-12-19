import { BRAND } from "@/lib/config";
import { money } from "@/lib/http";

export function brandLine(detail: string): string {
  return `${BRAND}: ${detail}`;
}

export function contractVerifiedReceipt(params: {
  description: string;
  amount: number;
  employeeName: string;
  date: string;
}): string {
  return brandLine(
    `${params.description} — ${money(params.amount)} locked for ${params.employeeName}, scheduled for ${params.date}`,
  );
}

export function paymentReceipt(params: { biller: string; amount: number; confirmation: string }): string {
  return brandLine(
    `Payment cleared — ${money(params.amount)} to ${params.biller}, confirmation ${params.confirmation}`,
  );
}

export function payrollReceipt(params: { worker: string; amount: number; confirmation: string }): string {
  return brandLine(
    `Payroll disbursed — ${money(params.amount)} to ${params.worker}, confirmation ${params.confirmation}`,
  );
}
