"use client";

import { useState } from "react";

export function PayrollActions() {
  const [message, setMessage] = useState<string | null>(null);

  async function runPayroll() {
    const response = await fetch("/api/payroll/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workerId: "w-1" }),
    });
    const json = await response.json();
    setMessage(json.notice || json.error);
  }

  async function bonus() {
    const response = await fetch("/api/payroll/bonus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ biometricSignature: "demo-ui-confirmation", recipientCount: 2 }),
    });
    const json = await response.json();
    setMessage(json.notice || json.error);
  }

  return (
    <section className="card p-6">
      <h2 className="text-2xl">Standing payroll authority</h2>
      <p className="mt-2 text-sm text-ivory-muted">
        Once a mandate is signed, regular payroll does not require a click per paycheck. Spot bonuses
        still require biometric sign-off.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button className="btn-primary" type="button" onClick={runPayroll}>
          Preview payroll run
        </button>
        <button className="btn-ghost" type="button" onClick={bonus}>
          Spontaneous spot bonus
        </button>
      </div>
      {message ? <p className="mt-3 text-sm text-ivory-muted">{message}</p> : null}
    </section>
  );
}
