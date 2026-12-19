"use client";

import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function enterDemo() {
    const response = await fetch("/api/auth/demo", { method: "POST" });
    const json = await response.json();
    if (!response.ok) {
      setMessage(json.error);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  async function register() {
    const optionsRes = await fetch("/api/auth/webauthn/register/options", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    });
    const options = await optionsRes.json();
    if (!optionsRes.ok) {
      setMessage(options.error);
      return;
    }
    const attestation = await startRegistration({ optionsJSON: options });
    const verifyRes = await fetch("/api/auth/webauthn/register/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, response: attestation }),
    });
    const verify = await verifyRes.json();
    if (!verifyRes.ok) {
      setMessage(verify.error);
      return;
    }
    router.push("/dashboard");
  }

  async function login() {
    const optionsRes = await fetch("/api/auth/webauthn/login/options", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const options = await optionsRes.json();
    if (!optionsRes.ok) {
      setMessage(options.error);
      return;
    }
    const assertion = await startAuthentication({ optionsJSON: options });
    const verifyRes = await fetch("/api/auth/webauthn/login/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, response: assertion }),
    });
    const verify = await verifyRes.json();
    if (!verifyRes.ok) {
      setMessage(verify.error);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm">
        Email
        <input
          className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label className="block text-sm">
        Name
        <input
          className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <div className="flex flex-col gap-3">
        <button className="btn-primary" type="button" onClick={login}>
          Sign in with passkey
        </button>
        <button className="btn-ghost" type="button" onClick={register}>
          Register a passkey
        </button>
        {demoMode ? (
          <button className="btn-ghost" type="button" onClick={enterDemo}>
            Enter labeled demo workspace
          </button>
        ) : null}
      </div>
      {message ? <p className="text-sm text-ivory-muted">{message}</p> : null}
    </div>
  );
}
