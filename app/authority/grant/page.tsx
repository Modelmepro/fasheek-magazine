import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { AuthorityGrantForm } from "@/components/AuthorityGrantForm";
import { loadWorkspace } from "@/lib/workspace";

export default async function AuthorityGrantPage() {
  const workspace = await loadWorkspace();
  if (!workspace) redirect("/login");
  return (
    <AppShell name={workspace.user.name}>
      <h1 className="text-4xl">Grant authority</h1>
      <p className="mt-3 max-w-2xl text-ivory-muted">
        Biometrics are required to grant, modify, or revoke a standing AuthorityMandate. After that,
        Veri Clearance does not ask for a click on every bill or paycheck.
      </p>
      <div className="card mt-6 p-6">
        <AuthorityGrantForm demo={workspace.demo} />
      </div>
    </AppShell>
  );
}
