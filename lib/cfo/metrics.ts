import { roundMoney } from "@/lib/agent/securitySandbox";

export interface EntityMetricInput {
  entityId: string;
  name: string;
  revenue: number;
  w2Payroll: number;
  w2Taxes: number;
  spend1099: number;
  contractualBonuses: number;
  discretionaryBonuses: number;
  operatingBills: number;
  vendors?: string[];
}

export interface EntityMetrics extends EntityMetricInput {
  totalCosts: number;
  netPnL: number;
  costToRevenueRatio: number;
}

export interface CrossEntityMetrics {
  entities: EntityMetrics[];
  revenue: number;
  w2PayrollAndTaxes: number;
  spend1099: number;
  upcomingContractualBonusLiabilities: number;
  discretionaryBonuses: number;
  operatingBills: number;
  netPnL: number;
  costToRevenueRatio: number;
  duplicateVendors: Array<{ vendor: string; entities: string[] }>;
}

export function computeEntityMetrics(input: EntityMetricInput): EntityMetrics {
  const w2 = roundMoney(input.w2Payroll + input.w2Taxes);
  const totalCosts = roundMoney(
    w2 + input.spend1099 + input.contractualBonuses + input.discretionaryBonuses + input.operatingBills,
  );
  const netPnL = roundMoney(input.revenue - totalCosts);
  const costToRevenueRatio = input.revenue === 0 ? 0 : roundMoney((totalCosts / input.revenue) * 100);
  return { ...input, totalCosts, netPnL, costToRevenueRatio };
}

export function aggregateCrossEntityMetrics(inputs: EntityMetricInput[]): CrossEntityMetrics {
  const entities = inputs.map(computeEntityMetrics);
  const revenue = roundMoney(entities.reduce((sum, row) => sum + row.revenue, 0));
  const w2PayrollAndTaxes = roundMoney(entities.reduce((sum, row) => sum + row.w2Payroll + row.w2Taxes, 0));
  const spend1099 = roundMoney(entities.reduce((sum, row) => sum + row.spend1099, 0));
  const upcomingContractualBonusLiabilities = roundMoney(
    entities.reduce((sum, row) => sum + row.contractualBonuses, 0),
  );
  const discretionaryBonuses = roundMoney(entities.reduce((sum, row) => sum + row.discretionaryBonuses, 0));
  const operatingBills = roundMoney(entities.reduce((sum, row) => sum + row.operatingBills, 0));
  const totalCosts = roundMoney(
    w2PayrollAndTaxes + spend1099 + upcomingContractualBonusLiabilities + discretionaryBonuses + operatingBills,
  );
  const netPnL = roundMoney(revenue - totalCosts);
  const costToRevenueRatio = revenue === 0 ? 0 : roundMoney((totalCosts / revenue) * 100);

  const vendorMap = new Map<string, Set<string>>();
  for (const input of inputs) {
    for (const vendor of input.vendors ?? []) {
      const key = vendor.trim().toLowerCase();
      if (!vendorMap.has(key)) vendorMap.set(key, new Set());
      vendorMap.get(key)?.add(input.name);
    }
  }
  const duplicateVendors = [...vendorMap.entries()]
    .filter(([, names]) => names.size > 1)
    .map(([vendor, names]) => ({ vendor, entities: [...names] }));

  return {
    entities,
    revenue,
    w2PayrollAndTaxes,
    spend1099,
    upcomingContractualBonusLiabilities,
    discretionaryBonuses,
    operatingBills,
    netPnL,
    costToRevenueRatio,
    duplicateVendors,
  };
}

export function highestCostToRevenue(metrics: CrossEntityMetrics): EntityMetrics | null {
  if (metrics.entities.length === 0) return null;
  return [...metrics.entities].sort((a, b) => b.costToRevenueRatio - a.costToRevenueRatio)[0] ?? null;
}
