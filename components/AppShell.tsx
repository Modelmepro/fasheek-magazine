import Link from "next/link";
import { isDemoMode } from "@/lib/config";

const LINKS = [
  { href: "/dashboard", label: "Treasury" },
  { href: "/dashboard/cfo", label: "AI CFO" },
  { href: "/dashboard/contracts", label: "Contracts" },
  { href: "/dashboard/payroll", label: "Payroll" },
  { href: "/dashboard/taxes", label: "Taxes" },
  { href: "/settings/authority", label: "Authority" },
];

export function AppShell({
  children,
  name,
}: {
  children: React.ReactNode;
  name: string;
}) {
  return (
    <div className="min-h-screen">
      {isDemoMode() ? (
        <div className="bg-emerald px-4 py-2 text-center text-sm text-ivory">
          Demo mode is on. Veri Clearance will not move money or decrypt vault secrets.
        </div>
      ) : null}
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/dashboard" className="brand-serif text-xl">
              Veri Clearance
            </Link>
            <p className="text-sm text-ivory-muted">{name}</p>
          </div>
          <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ivory-muted">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-full border border-white/10 px-3 py-1 hover:text-ivory">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
