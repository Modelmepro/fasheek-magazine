"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { usd } from "@/lib/format";

type DropzoneState = "idle" | "uploading" | "confirm";

interface ConfirmationSummary {
  contractId: string;
  workerName: string;
  entityName: string;
  demo: boolean;
  notice?: string;
  basePay: number;
  paySchedule: string;
  bonuses: Array<{ type: string; description: string; amount: number; dueDate: string }>;
}

interface WorkerChoice {
  id: string;
  fullName: string;
  entityName: string;
}

function bonusLabel(bonus: ConfirmationSummary["bonuses"][number]): string {
  if (bonus.type === "TENURE_ANNIVERSARY_BONUS") {
    return `${usd(bonus.amount)} 1-Year Anniversary Bonus`;
  }
  if (bonus.type === "SIGNING_BONUS") {
    return `${usd(bonus.amount)} Signing Bonus`;
  }
  if (bonus.type === "PERFORMANCE_MILESTONE_BONUS") {
    return `${usd(bonus.amount)} Performance Milestone Bonus`;
  }
  return `${usd(bonus.amount)} ${bonus.description}`;
}

export function ContractDropzone({
  demo,
  onReviewingChange,
  onBusyChange,
}: {
  demo: boolean;
  onReviewingChange?: (contractId: string | null) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<DropzoneState>("idle");
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ConfirmationSummary | null>(null);
  const [workers, setWorkers] = useState<WorkerChoice[]>([]);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  async function upload(file: File, workerPayeeId?: string) {
    setError(null);
    setConfirmMessage(null);
    setState("uploading");
    onBusyChange?.(true);
    const form = new FormData();
    form.set("file", file);
    if (workerPayeeId) form.set("workerPayeeId", workerPayeeId);
    const response = await fetch("/api/contracts/upload-and-parse", { method: "POST", body: form });
    const json = await response.json();
    if (response.status === 409 && Array.isArray(json.workers)) {
      setPendingFile(file);
      setWorkers(json.workers);
      setState("idle");
      setError(json.error);
      onBusyChange?.(false);
      return;
    }
    if (!response.ok) {
      setState("idle");
      setError(json.error || "The agreement could not be read.");
      onBusyChange?.(false);
      return;
    }
    setWorkers([]);
    setPendingFile(null);
    setSummary(json);
    setConfirmed(false);
    setState("confirm");
    onReviewingChange?.(json.contractId);
  }

  function onFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    void upload(file);
  }

  async function confirm() {
    if (!summary) return;
    let webauthnResponse: unknown;
    if (!demo) {
      const optionsRes = await fetch("/api/auth/webauthn/assert/options", { method: "POST" });
      const options = await optionsRes.json();
      if (!optionsRes.ok) {
        setConfirmMessage(options.error);
        return;
      }
      webauthnResponse = await startAuthentication({ optionsJSON: options });
    }
    const response = await fetch(`/api/contracts/${summary.contractId}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ honor: true, webauthnResponse }),
    });
    const json = await response.json();
    setConfirmMessage(json.notice || json.error || "Confirmed.");
    if (response.ok) {
      setConfirmed(true);
      router.refresh();
    }
  }

  if (state === "uploading") {
    return (
      <div className="card p-8 text-center" aria-live="polite">
        <div className="mx-auto h-2 w-full max-w-md overflow-hidden rounded-full bg-white/10">
          <div className="contract-progress h-full w-1/2 rounded-full bg-veridian" />
        </div>
        <p className="mt-5 text-lg">Securing contract in vault & reading compensation terms...</p>
        {demo ? <p className="mt-2 text-sm text-ivory-muted">Labeled demo mode. Live vault storage stays blocked.</p> : null}
      </div>
    );
  }

  if (state === "confirm" && summary) {
    return (
      <div className="card space-y-4 p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">Review extracted terms</p>
        <h2 className="text-3xl">{summary.workerName}</h2>
        <p className="text-sm text-ivory-muted">{summary.entityName}</p>
        <dl className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 p-4">
            <dt className="text-sm text-ivory-muted">Base salary</dt>
            <dd className="mt-1 text-2xl">{usd(summary.basePay)}</dd>
          </div>
          <div className="rounded-xl border border-white/10 p-4">
            <dt className="text-sm text-ivory-muted">Pay schedule</dt>
            <dd className="mt-1 text-2xl">{summary.paySchedule}</dd>
          </div>
        </dl>
        {summary.bonuses.length > 0 ? (
          <ul className="space-y-2">
            {summary.bonuses.map((bonus) => (
              <li key={`${bonus.type}-${bonus.dueDate}`} className="rounded-xl border border-white/10 p-4">
                {bonusLabel(bonus)}
              </li>
            ))}
          </ul>
        ) : null}
        {summary.notice ? <p className="text-sm text-ivory-muted">{summary.notice}</p> : null}
        {confirmed ? (
          <p className="text-veridian">Confirmed</p>
        ) : (
          <button className="btn-primary w-full text-lg md:w-auto" type="button" onClick={confirm}>
            Yes — Confirm & Honor Contract Terms
          </button>
        )}
        {confirmMessage ? <p className="text-sm text-ivory-muted">{confirmMessage}</p> : null}
        {confirmed ? (
          <button
            className="btn-ghost"
            type="button"
            onClick={() => {
              setSummary(null);
              setConfirmed(false);
              setConfirmMessage(null);
              setState("idle");
              onReviewingChange?.(null);
              onBusyChange?.(false);
            }}
          >
            Upload another agreement
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        className={`card flex min-h-48 w-full flex-col items-center justify-center px-6 py-10 text-center ${
          dragOver ? "border-veridian" : ""
        }`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          onFiles(event.dataTransfer.files);
        }}
      >
        <p className="max-w-xl text-xl">Drop signed Employment or Contractor PDF here, or click to select file</p>
        <p className="mt-3 text-sm text-ivory-muted">PDF only. Veri Clearance stores the file for you.</p>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="sr-only"
        onChange={(event) => onFiles(event.target.files)}
      />
      {workers.length > 0 ? (
        <div className="card space-y-3 p-4">
          <p>Who is this agreement for?</p>
          <div className="flex flex-wrap gap-2">
            {workers.map((worker) => (
              <button
                key={worker.id}
                type="button"
                className="btn-ghost"
                onClick={() => pendingFile && void upload(pendingFile, worker.id)}
              >
                {worker.fullName} · {worker.entityName}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {error ? <p className="text-sm text-ivory-muted">{error}</p> : null}
    </div>
  );
}
