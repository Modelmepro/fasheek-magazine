import { PayrollActions } from "@/components/PayrollActions";
import { loadWorkspace } from "@/lib/workspace";
import { usd } from "@/lib/format";

export default async function PayrollPage() {
  const workspace = await loadWorkspace();
  if (!workspace) return null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">Payroll</p>
        <h1 className="mt-2 text-4xl">W-2, 1099, and bonuses</h1>
      </div>
      <div className="grid gap-4">
        {workspace.workers.map((worker) => (
          <article key={String(worker.id)} className="card flex flex-col gap-2 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl">{worker.fullName}</h2>
              <p className="text-sm text-ivory-muted">
                {worker.workerType} · {worker.roleTitle} · {worker.paySchedule}
              </p>
            </div>
            <div className="text-right">
              <p>{usd(Number(worker.basePayAmount))}</p>
              <p className="text-sm text-ivory-muted">
                {worker.workerType === "CONTRACTOR_1099"
                  ? worker.w9Collected
                    ? "W-9 collected"
                    : "W-9 required before payout"
                  : "Embedded W-2 payroll"}
              </p>
            </div>
          </article>
        ))}
      </div>
      <PayrollActions />
    </div>
  );
}
