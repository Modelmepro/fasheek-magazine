"use client";

import { useState } from "react";

export function ContractUpload({
  demo,
  entities,
  workers,
}: {
  demo: boolean;
  entities: Array<{ id: string; name: string }>;
  workers: Array<{ id: string; fullName: string; entityId: string }>;
}) {
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    const response = await fetch("/api/contracts/parse", { method: "POST", body: formData });
    const json = await response.json();
    setMessage(json.notice || json.error || "Contract parsed and stored pending confirmation.");
  }

  return (
    <form action={onSubmit} className="card space-y-3 p-6">
      <h2 className="text-2xl">Upload signed agreement</h2>
      <input name="file" type="file" accept="application/pdf" required className="block w-full text-sm" />
      {!demo ? (
        <>
          <select name="entityId" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2" required>
            {entities.map((entity) => (
              <option key={entity.id} value={entity.id}>
                {entity.name}
              </option>
            ))}
          </select>
          <select name="workerPayeeId" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2" required>
            {workers.map((worker) => (
              <option key={worker.id} value={worker.id}>
                {worker.fullName}
              </option>
            ))}
          </select>
        </>
      ) : null}
      <button className="btn-primary" type="submit">
        Parse contract
      </button>
      {message ? <p className="text-sm text-ivory-muted">{message}</p> : null}
    </form>
  );
}
