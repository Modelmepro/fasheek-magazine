import { loadWorkspace } from "@/lib/workspace";
import { usd } from "@/lib/format";
import { executePaydayWaterfall } from "@/lib/payroll/waterfall";

export default async function DashboardPage() {
  const workspace = await loadWorkspace();
  if (!workspace) return null;

  const waterfall = executePaydayWaterfall({
    settledCash: 28000,
    pending: false,
    reserveBuffer: 5000,
    tier: workspace.tier,
    payrollItems: workspace.obligations
      .filter((row) => "status" in row && row.status === "SCHEDULED_ACTIVE")
      .map((row) => ({
        id: String(row.id),
        label: "description" in row ? String(row.description) : "Obligation",
        category: "PAYROLL" as const,
        amount: Number(row.amount),
      })),
    billers: workspace.billers.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      category: row.category as "MORTGAGE_RENT" | "UTILITIES" | "CREDIT_CARDS" | "VENDORS",
      paymentMode: row.paymentMode as "MINIMUM_DUE" | "FULL_STATEMENT",
      minimumDue: Number("lastMinimumDue" in row ? row.lastMinimumDue : 0),
      statementBalance: Number("lastStatementAmount" in row ? row.lastStatementAmount : 0),
    })),
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">Treasury</p>
        <h1 className="mt-2 text-4xl">Payday overview</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <article className="card p-5">
          <p className="text-sm text-ivory-muted">Late Fees Saved vs. Last Year</p>
          <p className="mt-2 text-3xl">{usd(workspace.user.priorYearLateFeesPaid)}</p>
        </article>
        <article className="card p-5">
          <p className="text-sm text-ivory-muted">Executive Time Reclaimed</p>
          <p className="mt-2 text-3xl">{usd(workspace.user.estimatedHourlyValue * 18)}</p>
        </article>
        <article className="card p-5">
          <p className="text-sm text-ivory-muted">Enterprise Payroll Replaced ROI</p>
          <p className="mt-2 text-3xl">
            {usd(workspace.user.replacedPayrollMonthlyBenchmark - (workspace.user.lockedMonthlyRate ?? 2000))}
          </p>
        </article>
      </div>
      <section className="card p-6">
        <h2 className="text-2xl">Payday Waterfall</h2>
        <p className="mt-2 text-sm text-ivory-muted">
          Settled deposits fund Enterprise payroll and contractual obligations first, then Mortgage/Rent,
          Utilities, Credit Cards, and Vendors, while protecting the reserve buffer.
        </p>
        <ul className="mt-4 space-y-2">
          {waterfall.paid.map((item) => (
            <li key={item.id} className="flex justify-between border-b border-white/10 py-2 text-sm">
              <span>
                {item.category} · {item.label}
              </span>
              <span>{usd(item.amount)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ivory-muted">Remaining cash after reserve protection: {usd(waterfall.remainingCash)}</p>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        {workspace.entities.map((entity) => (
          <article key={entity.id} className="card p-5">
            <h3 className="text-xl">{entity.name}</h3>
            <p className="mt-2 text-sm text-ivory-muted">{entity.industry}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
