import { roundMoney } from "@/lib/agent/securitySandbox";

export function scheduleC(params: { grossReceipts: number; expenses: number; contractorLabor: number }) {
  const totalExpenses = roundMoney(params.expenses + params.contractorLabor);
  return {
    form: "Schedule C" as const,
    grossReceipts: params.grossReceipts,
    totalExpenses,
    netProfit: roundMoney(params.grossReceipts - totalExpenses),
  };
}

export function scheduleE(params: { rentsReceived: number; expenses: number }) {
  return {
    form: "Schedule E" as const,
    rentsReceived: params.rentsReceived,
    expenses: params.expenses,
    netIncome: roundMoney(params.rentsReceived - params.expenses),
  };
}
