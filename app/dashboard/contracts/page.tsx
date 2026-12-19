import { ContractConfirm } from "@/components/ContractConfirm";
import { ContractUpload } from "@/components/ContractUpload";
import { loadWorkspace } from "@/lib/workspace";
import { usd } from "@/lib/format";

export default async function ContractsPage() {
  const workspace = await loadWorkspace();
  if (!workspace) return null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">Contract ledger</p>
        <h1 className="mt-2 text-4xl">AI Contract Ledger</h1>
        <p className="mt-3 max-w-2xl text-ivory-muted">
          Upload a signed agreement, review every extracted obligation, then confirm with biometrics.
          Nothing executes until the employer clicks Yes.
        </p>
      </div>
      <ContractUpload
        demo={workspace.demo}
        entities={workspace.entities.map((entity) => ({ id: String(entity.id), name: String(entity.name) }))}
        workers={workspace.workers.map((worker) => ({
          id: String(worker.id),
          fullName: String(worker.fullName),
          entityId: String(worker.entityId),
        }))}
      />
      {workspace.contracts.map((contract) => {
        const summary = "extractedSummary" in contract ? contract.extractedSummary : null;
        const workerName = "workerName" in contract ? String(contract.workerName) : "Worker";
        const confirmed = "employerConfirmed" in contract ? Boolean(contract.employerConfirmed) : false;
        return (
          <article key={String(contract.id)} className="card p-6">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl">{workerName}</h2>
                <p className="text-sm text-ivory-muted">
                  {"entityName" in contract ? String(contract.entityName) : "Entity"} · hash{" "}
                  {"contractFileHash" in contract ? String(contract.contractFileHash) : ""}
                </p>
              </div>
              <p className="text-sm text-veridian">{confirmed ? "Confirmed" : "Awaiting employer confirmation"}</p>
            </div>
            {summary ? (
              <ul className="mt-4 space-y-3">
                {summary.obligations.map((item) => {
                  const clause =
                    "clause" in item && item.clause
                      ? String(item.clause)
                      : "quotedClauseText" in item
                        ? String(item.quotedClauseText)
                        : "";
                  return (
                    <li key={`${item.type}-${item.dueDate}-${clause}`} className="rounded-xl border border-white/10 p-4">
                      <p className="font-medium">
                        {item.type} · {usd(item.amount)} · {item.dueDate}
                      </p>
                      <p className="mt-2 text-sm text-ivory-muted">“{clause}”</p>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {!confirmed ? (
              <ContractConfirm contractId={String(contract.id)} demo={workspace.demo} />
            ) : workspace.demo ? (
              <p className="mt-3 text-sm text-ivory-muted">
                Demo confirmation recorded in the UI only. Dual-sided email and automated payouts stay blocked without live providers.
              </p>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
