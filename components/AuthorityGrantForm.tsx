"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { useState } from "react";

const SCOPES = ["GLOBAL", "ENTITY", "BILLER", "PAYROLL_W2_1099", "ANNUAL_PROFIT_BONUS", "CONTRACT_LEDGER"];

export function AuthorityGrantForm({ demo }: { demo: boolean }) {
  const [scopeType, setScopeType] = useState("GLOBAL");
  const [message, setMessage] = useState<string | null>(null);

  async function grant() {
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
    const response = await fetch("/api/authority", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scopeType,
        entityName: "Company A LLC",
        webauthnResponse,
      }),
    });
    const json = await response.json();
    setMessage(json.notice || json.error || "Mandate granted.");
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm">
        Scope
        <select
          className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2"
          value={scopeType}
          onChange={(event) => setScopeType(event.target.value)}
        >
          {SCOPES.map((scope) => (
            <option key={scope}>{scope}</option>
          ))}
        </select>
      </label>
      <button className="btn-primary" type="button" onClick={grant}>
        Sign mandate with biometrics
      </button>
      {message ? <p className="text-sm text-ivory-muted">{message}</p> : null}
    </div>
  );
}
