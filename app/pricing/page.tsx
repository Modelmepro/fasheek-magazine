import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { isDemoMode } from "@/lib/config";
import { demoFoundingCount } from "@/lib/demo/data";
import { usd } from "@/lib/format";
import {
  FOUNDING_ANNUAL_UPFRONT,
  FOUNDING_COHORT_CAP,
  FOUNDING_THREE_YEAR_SAVINGS_VS_CORE,
  TIER_LIMITS,
} from "@/lib/tiers/limits";
import { PricingActions } from "@/components/PricingActions";

export default function PricingPage() {
  const foundingCount = isDemoMode() ? demoFoundingCount : 0;
  const remaining = Math.max(FOUNDING_COHORT_CAP - foundingCount, 0);
  const foundingOpen = foundingCount < FOUNDING_COHORT_CAP;

  const tiers = [
    TIER_LIMITS.STARTER,
    TIER_LIMITS.GROWTH,
    TIER_LIMITS.PRIVATE_WEALTH,
    foundingOpen ? TIER_LIMITS.ENTERPRISE_FOUNDING : TIER_LIMITS.ENTERPRISE_CORE,
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 md:px-6">
        <p className="text-sm uppercase tracking-[0.3em] text-veridian">Membership</p>
        <h1 className="mt-3 text-4xl md:text-5xl">Veri Clearance pricing</h1>
        <p className="mt-4 max-w-2xl text-ivory-muted">
          Starter includes a 30-day trial for first-time subscribers. Growth and Private Wealth bill at
          full price from day one. Founding Enterprise is a 3-year rate lock with zero discounts.
        </p>

        <div className="card mt-8 p-6">
          <p className="text-sm text-veridian">Founding 1,000 live counter</p>
          <p className="mt-2 text-3xl">
            {foundingCount} / {FOUNDING_COHORT_CAP} seats claimed
          </p>
          <p className="mt-2 text-ivory-muted">
            {remaining} founding seats remain. Locked 3-year savings versus Enterprise Core:{" "}
            {usd(FOUNDING_THREE_YEAR_SAVINGS_VS_CORE)}+. After seat 1,000, Enterprise auto-transitions to
            Core, Scale, and Institutional.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {tiers.map((tier) => (
            <article key={tier.id} className="card flex flex-col p-6">
              <h2 className="text-2xl">{tier.name}</h2>
              <p className="mt-3 text-3xl">
                {usd(tier.monthlyHeadline)}
                <span className="text-base text-ivory-muted"> / mo</span>
              </p>
              {tier.id === "STARTER" ? (
                <p className="mt-2 text-sm text-veridian">30-day free trial for first-time subscribers</p>
              ) : tier.id === "ENTERPRISE_FOUNDING" ? (
                <p className="mt-2 text-sm text-ivory-muted">
                  Billed annually upfront ({usd(FOUNDING_ANNUAL_UPFRONT)}/yr) — Rate locked for 3 years
                </p>
              ) : (
                <p className="mt-2 text-sm text-ivory-muted">Full price from day 1</p>
              )}
              <ul className="mt-4 space-y-2 text-sm text-ivory-muted">
                <li>{tier.maxBillers ? `Up to ${tier.maxBillers} billers` : "Unlimited billers"}</li>
                <li>Default payment mode: {tier.defaultPaymentMode === "MINIMUM_DUE" ? "Minimum payment due" : "Full statement balance"}</li>
                {tier.lateFeeCard ? <li>Late Fees Saved vs. Last Year</li> : null}
                {tier.paydayWaterfall ? <li>Real-time Payday Waterfall</li> : null}
                {tier.cpaLink ? <li>Read-only CPA link</li> : null}
                {tier.timeReclaimedCard ? <li>Executive Time Reclaimed</li> : null}
                {tier.contractLedger ? <li>AI Contract Ledger, W-2 & 1099 payroll, AI CFO</li> : null}
              </ul>
              <div className="mt-6">
                <PricingActions tier={tier.id} />
              </div>
            </article>
          ))}
        </div>

        {!foundingOpen ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[TIER_LIMITS.ENTERPRISE_CORE, TIER_LIMITS.ENTERPRISE_SCALE, TIER_LIMITS.ENTERPRISE_INSTITUTIONAL].map(
              (tier) => (
                <article key={tier.id} className="card p-6">
                  <h2 className="text-2xl">{tier.name}</h2>
                  <p className="mt-2 text-3xl">{usd(tier.monthlyHeadline)} / mo</p>
                </article>
              ),
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[TIER_LIMITS.ENTERPRISE_CORE, TIER_LIMITS.ENTERPRISE_SCALE, TIER_LIMITS.ENTERPRISE_INSTITUTIONAL].map(
              (tier) => (
                <article key={tier.id} className="card p-6 opacity-80">
                  <h2 className="text-xl">{tier.name}</h2>
                  <p className="mt-2 text-2xl">{usd(tier.monthlyHeadline)} / mo</p>
                  <p className="mt-2 text-sm text-ivory-muted">Activates after the Founding 1,000 close.</p>
                </article>
              ),
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
