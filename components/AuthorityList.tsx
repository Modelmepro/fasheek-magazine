"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";

export function AuthorityList({
  demo,
  mandates,
}: {
  demo: boolean;
  mandates: Array<{ id: string; scopeType: string; entityName: string; isActive: boolean; expiresAt: string }>;
}) {
  const router = useRouter();

  async function revoke(id: string) {
    let webauthnResponse: unknown;
    if (!demo) {
      const optionsRes = await fetch("/api/auth/webauthn/assert/options", { method: "POST" });
      const options = await optionsRes.json();
      if (!optionsRes.ok) return;
      webauthnResponse = await startAuthentication({ optionsJSON: options });
    }
    await fetch(`/api/authority/${id}/revoke`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ webauthnResponse }),
    });
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-3">
      {mandates.map((mandate) => (
        <article key={mandate.id} className="card flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl">{mandate.scopeType}</h2>
            <p className="text-sm text-ivory-muted">
              {mandate.entityName} · expires {mandate.expiresAt} · {mandate.isActive ? "Active" : "Revoked"}
            </p>
          </div>
          {mandate.isActive ? (
            <button className="btn-ghost" type="button" onClick={() => revoke(mandate.id)}>
              Revoke
            </button>
          ) : null}
        </article>
      ))}
    </div>
  );
}
