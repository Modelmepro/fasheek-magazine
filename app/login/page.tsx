import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { LoginForm } from "@/components/LoginForm";
import { isDemoMode } from "@/lib/config";

export default function LoginPage() {
  return (
    <>
      <SiteHeader compact />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 py-16">
        <h1 className="text-4xl">Veri Clearance login</h1>
        <p className="mt-3 text-ivory-muted">
          Passkey login requires user verification. Biometrics are required to enter the treasury.
        </p>
        <div className="card mt-8 p-6">
          <LoginForm demoMode={isDemoMode()} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
