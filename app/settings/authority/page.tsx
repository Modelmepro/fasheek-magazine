import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { AuthorityList } from "@/components/AuthorityList";
import { loadWorkspace } from "@/lib/workspace";
import Link from "next/link";

export default async function AuthoritySettingsPage() {
  const workspace = await loadWorkspace();
  if (!workspace) redirect("/login");
  return (
    <AppShell name={workspace.user.name}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-4xl">Authority settings</h1>
        <Link href="/authority/grant" className="btn-primary text-center">
          Grant mandate
        </Link>
      </div>
      <AuthorityList
        demo={workspace.demo}
        mandates={workspace.mandates.map((mandate) => ({
          id: String(mandate.id),
          scopeType: String(mandate.scopeType),
          entityName: "entityName" in mandate ? String(mandate.entityName) : "Entity",
          isActive: Boolean(mandate.isActive),
          expiresAt: String("expiresAt" in mandate ? mandate.expiresAt : ""),
        }))}
      />
    </AppShell>
  );
}
