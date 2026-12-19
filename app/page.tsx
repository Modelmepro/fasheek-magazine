import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-16 md:px-6">
        <section className="max-w-3xl">
          <p className="text-sm uppercase tracking-[0.3em] text-veridian">Private treasury</p>
          <h1 className="mt-4 text-4xl leading-tight md:text-6xl">
            Veri Clearance keeps payroll, contracts, and bills in one quiet ledger.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-ivory-muted">
            Standing biometric authority, dual-sided contract transparency, and a payday waterfall that
            funds people first, then obligations, while protecting your reserve.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/pricing" className="btn-primary text-center">
              View pricing
            </Link>
            <Link href="/login" className="btn-ghost text-center">
              Client login
            </Link>
          </div>
        </section>
        <section className="grid gap-4 md:grid-cols-3">
          {[
            ["Contract ledger", "AI extracts clauses. Nothing pays until the employer confirms with biometrics."],
            ["Payroll treasury", "W-2 via embedded payroll. 1099 ACH after W-9 collection."],
            ["AI CFO", "Deterministic cross-entity metrics before any model narration."],
          ].map(([title, copy]) => (
            <article key={title} className="card p-6">
              <h2 className="text-2xl">{title}</h2>
              <p className="mt-3 text-ivory-muted">{copy}</p>
            </article>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
