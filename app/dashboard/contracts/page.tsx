import { ContractsBoard } from "@/components/contracts/ContractsBoard";
import { loadWorkspace } from "@/lib/workspace";

export default async function ContractsPage() {
  const workspace = await loadWorkspace();
  if (!workspace) return null;

  const contracts = workspace.contracts.map((contract) => {
    const summary = "extractedSummary" in contract ? contract.extractedSummary : null;
    const obligations = (summary?.obligations ?? []).map((item) => {
      const clause =
        "clause" in item && item.clause
          ? String(item.clause)
          : "quotedClauseText" in item
            ? String(item.quotedClauseText)
            : "";
      return {
        type: String(item.type),
        amount: Number(item.amount),
        dueDate: String(item.dueDate),
        clause,
      };
    });
    return {
      id: String(contract.id),
      workerName: "workerName" in contract ? String(contract.workerName) : "Worker",
      entityName: "entityName" in contract ? String(contract.entityName) : "Entity",
      contractFileHash: "contractFileHash" in contract ? String(contract.contractFileHash) : "",
      employerConfirmed: "employerConfirmed" in contract ? Boolean(contract.employerConfirmed) : false,
      obligations,
    };
  });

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
      <ContractsBoard demo={workspace.demo} contracts={contracts} />
    </div>
  );
}
