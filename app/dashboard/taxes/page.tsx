import { loadWorkspace } from "@/lib/workspace";
import { usd } from "@/lib/format";
import { scheduleC, scheduleE } from "@/lib/taxes/schedule";
import { yearEnd1099NecSummary } from "@/lib/payroll/contractors";

export default async function TaxesPage() {
  const workspace = await loadWorkspace();
  if (!workspace) return null;
  const c = scheduleC({
    grossReceipts: workspace.metrics.revenue,
    expenses: workspace.metrics.operatingBills,
    contractorLabor: workspace.metrics.spend1099,
  });
  const e = scheduleE({ rentsReceived: 91000, expenses: 27400 });
  const nec = yearEnd1099NecSummary(
    workspace.workers
      .filter((worker) => worker.workerType === "CONTRACTOR_1099")
      .map((worker) => ({ workerName: worker.fullName, totalPaid: Number(worker.basePayAmount) * 12 })),
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">Tax season</p>
        <h1 className="mt-2 text-4xl">Schedule C/E and year-end summaries</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <article className="card p-6">
          <h2 className="text-2xl">Schedule C</h2>
          <p className="mt-3">Gross receipts {usd(c.grossReceipts)}</p>
          <p>Net profit {usd(c.netProfit)}</p>
        </article>
        <article className="card p-6">
          <h2 className="text-2xl">Schedule E</h2>
          <p className="mt-3">Rents {usd(e.rentsReceived)}</p>
          <p>Net income {usd(e.netIncome)}</p>
        </article>
      </div>
      <article className="card p-6">
        <h2 className="text-2xl">1099-NEC summaries</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {nec.map((row) => (
            <li key={row.workerName}>
              {row.workerName}: {usd(row.totalPaid)}
            </li>
          ))}
        </ul>
        <a className="btn-primary mt-4 inline-block" href="/api/taxes/export">
          Export CSV
        </a>
        <p className="mt-4 text-sm text-ivory-muted">
          Read-only CPA link: <a href="/cpa/demo-cpa-readonly">/cpa/demo-cpa-readonly</a>
        </p>
      </article>
    </div>
  );
}
