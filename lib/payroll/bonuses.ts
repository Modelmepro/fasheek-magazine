import { roundMoney } from "@/lib/agent/securitySandbox";

export interface BonusRuleInput {
  calculationMode: "PROFIT_PERCENTAGE_POOL" | "FLAT_AMOUNT_PER_PERSON" | "TOTAL_FIXED_POOL";
  profitSharePercent?: number | null;
  fixedAmountValue?: number | null;
  minNetProfitThreshold: number;
  maxBonusCap: number;
  recipientCount: number;
  netProfit: number;
}

export function calculateBonusPool(rule: BonusRuleInput): { eligible: boolean; pool: number; perPerson: number } {
  if (rule.netProfit < rule.minNetProfitThreshold || rule.recipientCount <= 0) {
    return { eligible: false, pool: 0, perPerson: 0 };
  }

  let pool = 0;
  if (rule.calculationMode === "PROFIT_PERCENTAGE_POOL") {
    pool = rule.netProfit * ((rule.profitSharePercent ?? 0) / 100);
  } else if (rule.calculationMode === "FLAT_AMOUNT_PER_PERSON") {
    pool = (rule.fixedAmountValue ?? 0) * rule.recipientCount;
  } else {
    pool = rule.fixedAmountValue ?? 0;
  }

  pool = Math.min(pool, rule.maxBonusCap);
  pool = roundMoney(pool);
  return {
    eligible: pool > 0,
    pool,
    perPerson: roundMoney(pool / rule.recipientCount),
  };
}

export function supplementalWithholdingEstimate(gross: number): { federal: number; fica: number; net: number } {
  const federal = roundMoney(gross * 0.22);
  const fica = roundMoney(gross * 0.0765);
  return { federal, fica, net: roundMoney(gross - federal - fica) };
}
