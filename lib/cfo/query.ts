import OpenAI from "openai";
import { isDemoMode, optionalEnv } from "@/lib/config";
import { aggregateCrossEntityMetrics, highestCostToRevenue, type CrossEntityMetrics } from "@/lib/cfo/metrics";
import { demoMetricsByEntity, demoObligations } from "@/lib/demo/data";
import { money } from "@/lib/http";

export function deterministicCfoAnswer(query: string, metrics: CrossEntityMetrics) {
  const q = query.toLowerCase();
  if (q.includes("highest cost-to-revenue") || q.includes("cost-to-revenue")) {
    const top = highestCostToRevenue(metrics);
    return {
      title: "Highest cost-to-revenue entity",
      table: metrics.entities.map((row) => ({
        entity: row.name,
        costToRevenueRatio: `${row.costToRevenueRatio}%`,
        netPnL: money(row.netPnL),
      })),
      actionPlan: top
        ? `${top.name} currently has the highest cost-to-revenue ratio at ${top.costToRevenueRatio}%. Review operating bills and contractor spend there first.`
        : "No entities available.",
    };
  }

  if (q.includes("bonus") || q.includes("90 days")) {
    return {
      title: "Upcoming contractual bonuses",
      table: demoObligations.map((row) => ({
        entity: row.entityName,
        worker: row.workerName,
        amount: money(row.amount),
        dueDate: row.dueDate,
        status: row.status,
      })),
      actionPlan:
        "Reserve cash 30 days before each due date. W-2 bonuses route through supplemental withholding; 1099 bonuses route through ACH after W-9 collection.",
    };
  }

  if (q.includes("cut") || q.includes("reallocate")) {
    return {
      title: "Expense reduction plan",
      table: metrics.entities.map((row) => ({
        entity: row.name,
        operatingBills: money(row.operatingBills),
        contractorSpend: money(row.spend1099),
      })),
      actionPlan:
        "Target duplicate vendors and the highest operating-bill entities first. Reallocate recovered cash to the entity with the strongest net P&L after reserve buffers.",
    };
  }

  return {
    title: "Cross-entity verified metrics",
    table: metrics.entities.map((row) => ({
      entity: row.name,
      revenue: money(row.revenue),
      netPnL: money(row.netPnL),
      costToRevenueRatio: `${row.costToRevenueRatio}%`,
    })),
    actionPlan: `Portfolio net P&L is ${money(metrics.netPnL)} with a ${metrics.costToRevenueRatio}% cost-to-revenue ratio.`,
  };
}

export async function narrateCfoAnswer(query: string, deterministic: ReturnType<typeof deterministicCfoAnswer>) {
  if (isDemoMode() || !optionalEnv("OPENAI_API_KEY")) {
    return deterministic;
  }
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1",
    messages: [
      {
        role: "system",
        content:
          "You are the Veri Clearance AI CFO. Use only the verified figures provided. Do not invent dollar amounts.",
      },
      {
        role: "user",
        content: JSON.stringify({ query, deterministic }),
      },
    ],
  });
  return {
    ...deterministic,
    narration: completion.choices[0]?.message?.content ?? deterministic.actionPlan,
  };
}

export function demoMetrics() {
  return aggregateCrossEntityMetrics(
    demoMetricsByEntity.map((row) => ({ ...row, vendors: ["City Utilities", "Office Supply Co"] })),
  );
}
