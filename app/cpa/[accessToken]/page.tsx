import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { DEMO_CPA_TOKEN, demoMetricsByEntity, demoWorkers } from "@/lib/demo/data";
import { isDemoMode } from "@/lib/config";
import { usd } from "@/lib/format";
import { aggregateCrossEntityMetrics } from "@/lib/cfo/metrics";

export default async function CpaPage({ params }: { params: Promise<{ accessToken: string }> }) {
  const { accessToken } = await params;
  if (!(isDemoMode() && accessToken === DEMO_CPA_TOKEN)) {
    notFound();
  }
  const metrics = aggregateCrossEntityMetrics(demoMetricsByEntity);

  return (
    <>
      <SiteHeader compact />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12">
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">Read-only CPA access</p>
        <h1 className="mt-3 text-4xl">Veri Clearance tax package</h1>
        <p className="mt-3 text-ivory-muted">
          This grant is revocable and read-only. Demo token {DEMO_CPA_TOKEN} is labeled sample data.
        </p>
        <section className="card mt-8 p-6">
          <h2 className="text-2xl">Cross-entity P&L</h2>
          <p className="mt-3">Revenue {usd(metrics.revenue)}</p>
          <p>Net P&L {usd(metrics.netPnL)}</p>
        </section>
        <section className="card mt-4 p-6">
          <h2 className="text-2xl">Workers</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {demoWorkers.map((worker) => (
              <li key={worker.id}>
                {worker.fullName} · {worker.workerType}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
