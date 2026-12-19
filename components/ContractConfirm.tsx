"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ContractConfirm({ contractId }: { contractId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  async function confirm() {
    const response = await fetch(`/api/contracts/${contractId}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ honor: true, biometricSignature: "demo-ui-confirmation" }),
    });
    const json = await response.json();
    setMessage(json.notice || json.error || "Confirmed.");
    router.refresh();
  }

  return (
    <div className="mt-4">
      <button className="btn-primary" type="button" onClick={confirm}>
        Yes — Confirm & Honor Contract Terms
      </button>
      {message ? <p className="mt-3 text-sm text-ivory-muted">{message}</p> : null}
    </div>
  );
}
