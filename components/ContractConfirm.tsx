"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ContractConfirm({ contractId, demo }: { contractId: string; demo: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  async function confirm() {
    let webauthnResponse: unknown;
    if (!demo) {
      const optionsRes = await fetch("/api/auth/webauthn/assert/options", { method: "POST" });
      const options = await optionsRes.json();
      if (!optionsRes.ok) {
        setMessage(options.error);
        return;
      }
      webauthnResponse = await startAuthentication({ optionsJSON: options });
    }
    const response = await fetch(`/api/contracts/${contractId}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ honor: true, webauthnResponse }),
    });
    const json = await response.json();
    setMessage(json.notice || json.error || "Confirmed.");
    if (response.ok) router.refresh();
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
