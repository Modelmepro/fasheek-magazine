"use client";

import { useState } from "react";
import { ContractConfirm } from "@/components/ContractConfirm";
import { ContractDropzone } from "@/components/contracts/ContractDropzone";
import { usd } from "@/lib/format";

export interface ContractCard {
  id: string;
  workerName: string;
  entityName: string;
  contractFileHash: string;
  employerConfirmed: boolean;
  obligations: Array<{ type: string; amount: number; dueDate: string; clause: string }>;
}

export function ContractsBoard({ demo, contracts }: { demo: boolean; contracts: ContractCard[] }) {
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-6">
      <ContractDropzone demo={demo} onReviewingChange={setReviewingId} onBusyChange={setBusy} />
      {contracts
        .filter((contract) => contract.id !== reviewingId && !(busy && !contract.employerConfirmed))
        .map((contract) => (
          <article key={contract.id} className="card p-6">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl">{contract.workerName}</h2>
                <p className="break-all text-sm text-ivory-muted">
                  {contract.entityName} · hash {contract.contractFileHash}
                </p>
              </div>
              <p className="text-sm text-veridian">
                {contract.employerConfirmed ? "Confirmed" : "Awaiting employer confirmation"}
              </p>
            </div>
            <ul className="mt-4 space-y-3">
              {contract.obligations.map((item) => (
                <li key={`${item.type}-${item.dueDate}-${item.clause}`} className="rounded-xl border border-white/10 p-4">
                  <p className="font-medium">
                    {item.type} · {usd(item.amount)} · {item.dueDate}
                  </p>
                  <p className="mt-2 text-sm text-ivory-muted">“{item.clause}”</p>
                </li>
              ))}
            </ul>
            {!contract.employerConfirmed ? (
              <ContractConfirm contractId={contract.id} demo={demo} />
            ) : demo ? (
              <p className="mt-3 text-sm text-ivory-muted">
                Demo confirmation recorded in the UI only. Dual-sided email and automated payouts stay blocked without live providers.
              </p>
            ) : null}
          </article>
        ))}
    </div>
  );
}
