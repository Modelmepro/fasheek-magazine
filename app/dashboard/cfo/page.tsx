import { CfoSearch } from "@/components/CfoSearch";
import { loadWorkspace } from "@/lib/workspace";
import { usd } from "@/lib/format";

export default async function CfoPage() {
  const workspace = await loadWorkspace();
  if (!workspace) return null;
  const metrics = workspace.metrics;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">AI CFO</p>
        <h1 className="mt-2 text-4xl">Command bar</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Metric label="Revenue" value={usd(metrics.revenue)} />
        <Metric label="W-2 payroll + taxes" value={usd(metrics.w2PayrollAndTaxes)} />
        <Metric label="1099 spend" value={usd(metrics.spend1099)} />
        <Metric label="Net P&L" value={usd(metrics.netPnL)} />
      </div>
      <section className="card overflow-x-auto p-6">
        <h2 className="text-2xl">Verified comparison</h2>
        <table className="mt-4 min-w-[36rem] w-full text-left text-sm">
          <thead className="text-ivory-muted">
            <tr>
              <th className="py-2 pr-4">Entity</th>
              <th className="py-2 pr-4">Revenue</th>
              <th className="py-2 pr-4">Cost-to-revenue</th>
              <th className="py-2">Net P&L</th>
            </tr>
          </thead>
          <tbody>
            {metrics.entities.map((row) => (
              <tr key={row.entityId} className="border-t border-white/10">
                <td className="py-2 pr-4 whitespace-nowrap">{row.name}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{usd(row.revenue)}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{row.costToRevenueRatio}%</td>
                <td className="py-2 whitespace-nowrap">{usd(row.netPnL)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <CfoSearch />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <article className="card p-5">
      <p className="text-sm text-ivory-muted">{label}</p>
      <p className="mt-2 text-2xl">{value}</p>
    </article>
  );
}
