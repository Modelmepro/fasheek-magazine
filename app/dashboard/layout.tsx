import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { loadWorkspace } from "@/lib/workspace";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const workspace = await loadWorkspace();
  if (!workspace) redirect("/login");
  return <AppShell name={workspace.user.name}>{children}</AppShell>;
}
