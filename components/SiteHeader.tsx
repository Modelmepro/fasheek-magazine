import Link from "next/link";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="border-b border-white/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
        <Link href="/" className="brand-serif text-xl tracking-wide">
          Veri Clearance
        </Link>
        <nav className="flex items-center gap-3 text-sm text-ivory-muted">
          <Link href="/pricing">Pricing</Link>
          <Link href="/login" className="btn-primary text-sm">
            {compact ? "Enter" : "Client login"}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 px-4 py-8 text-center text-sm text-ivory-muted">
      © {new Date().getFullYear()} Veri Clearance. Private treasury, payroll, and contract ledger.
    </footer>
  );
}
