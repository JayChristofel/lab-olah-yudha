import { AppShell } from "@/components/app-shell";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell priority>
      <main className="min-w-0">{children}</main>
    </AppShell>
  );
}
