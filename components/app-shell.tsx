import { Canvas, PriorityIsland, TopBar } from "./shell";
import { MobileDock, Sidebar } from "./nav";

/** Satu kerangka untuk semua halaman ber-sidebar: sidebar, header, dan dock ponsel */
export function AppShell({ children, priority = false }: { children: React.ReactNode; priority?: boolean }) {
  return (
    <Canvas>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 p-3 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:p-4 sm:pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:pb-4">
            {priority && <PriorityIsland />}
            {children}
          </div>
        </div>
      </div>
      <MobileDock />
    </Canvas>
  );
}
