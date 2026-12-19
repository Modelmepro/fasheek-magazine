"use client";

import { useState } from "react";

export function PricingActions({ tier }: { tier: string }) {
  const [message, setMessage] = useState<string | null>(null);

  async function checkout() {
    const response = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier, email: "principal@vericlearance.example" }),
    });
    const json = await response.json();
    if (json.url) {
      window.location.href = json.url;
      return;
    }
    setMessage(json.notice || json.error || "Checkout is unavailable until Stripe keys are configured.");
  }

  return (
    <div>
      <button className="btn-primary w-full" onClick={checkout} type="button">
        Select {tier.replaceAll("_", " ")}
      </button>
      {message ? <p className="mt-3 text-sm text-ivory-muted">{message}</p> : null}
    </div>
  );
}
