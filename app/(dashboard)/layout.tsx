import { Canvas, PriorityIsland, TopBar } from "@/components/shell";
import { MobileDock, Sidebar } from "@/components/nav";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Canvas>
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-3 p-3 pb-24 lg:pb-3">
        <TopBar
          role="Pimpinan Latihan"
          initials="PL"
          switcher={{
            items: [
              { label: "Dashboard", href: "/ringkasan" },
              { label: "Input", href: "/operator" },
            ],
            active: "Dashboard",
          }}
        />
        <PriorityIsland text="Kep-C-02 menunggu arahan pimpinan" time="14.00" href="/keputusan" />
        <div className="flex flex-1 items-start gap-4">
          <Sidebar />
          <main className="flex min-w-0 flex-1 flex-col gap-3">{children}</main>
        </div>
      </div>
      <MobileDock />
    </Canvas>
  );
}
