import { computePaymentAmount, roundMoney } from "@/lib/agent/securitySandbox";
import { isEnterpriseTier, type TierId } from "@/lib/tiers/limits";

export type WaterfallCategory = "PAYROLL" | "MORTGAGE_RENT" | "UTILITIES" | "CREDIT_CARDS" | "VENDORS";

export interface WaterfallItem {
  id: string;
  label: string;
  category: WaterfallCategory;
  amount: number;
}

export interface WaterfallResult {
  paid: WaterfallItem[];
  skipped: Array<WaterfallItem & { reason: string }>;
  remainingCash: number;
}

const BILL_ORDER: WaterfallCategory[] = ["MORTGAGE_RENT", "UTILITIES", "CREDIT_CARDS", "VENDORS"];

export function executePaydayWaterfall(params: {
  settledCash: number;
  pending: boolean;
  reserveBuffer: number;
  tier: TierId;
  payrollItems: WaterfallItem[];
  billers: Array<{
    id: string;
    name: string;
    category: Exclude<WaterfallCategory, "PAYROLL">;
    paymentMode: "MINIMUM_DUE" | "FULL_STATEMENT";
    minimumDue: number;
    statementBalance: number;
  }>;
}): WaterfallResult {
  if (params.pending) {
    return { paid: [], skipped: [], remainingCash: params.settledCash };
  }

  let cash = roundMoney(params.settledCash);
  const paid: WaterfallItem[] = [];
  const skipped: Array<WaterfallItem & { reason: string }> = [];

  const tryPay = (item: WaterfallItem) => {
    if (cash - item.amount < params.reserveBuffer) {
      skipped.push({ ...item, reason: "Protected PaydayRule.reserveBuffer" });
      return;
    }
    cash = roundMoney(cash - item.amount);
    paid.push(item);
  };

  if (isEnterpriseTier(params.tier)) {
    for (const item of params.payrollItems) {
      tryPay(item);
    }
  }

  for (const category of BILL_ORDER) {
    for (const biller of params.billers.filter((row) => row.category === category)) {
      const amount = computePaymentAmount({
        paymentMode: biller.paymentMode,
        minimumDue: biller.minimumDue,
        statementBalance: biller.statementBalance,
      });
      tryPay({
        id: biller.id,
        label: biller.name,
        category,
        amount,
      });
    }
  }

  return { paid, skipped, remainingCash: cash };
}
