import Link from "next/link";
import { Search } from "lucide-react";
import { exercise } from "@/lib/mock";
import { PhaseStepper, cx } from "./ui";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-sm bg-primary"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="8" height="8" rx="3" fill="var(--on-primary)" />
        <rect x="13" y="3" width="8" height="8" rx="4" fill="var(--on-primary)" fillOpacity="0.65" />
        <rect x="3" y="13" width="18" height="8" rx="4" fill="var(--on-primary)" fillOpacity="0.85" />
      </svg>
    </span>
  );
}

export function TopBar({
  role,
  initials,
  switcher,
}: {
  role: string;
  initials: string;
  switcher?: { items: { label: string; href: string }[]; active: string };
}) {
  return (
    <header className="glass sticky top-3 z-30 flex h-16 shrink-0 items-center justify-between gap-3 rounded-shell px-4">
      <div className="flex items-center gap-3">
        <Link href="/ringkasan" className="focus-ring flex items-center gap-2 rounded-sm">
          <LogoMark />
          <span className="font-display text-h3 font-bold whitespace-nowrap">Laboratorium Olah Yudha</span>
        </Link>
      </div>

      <div className="hidden items-center gap-3 xl:flex">
        <PhaseStepper compact />
        <span className="hidden text-table whitespace-nowrap text-ink 2xl:inline">
          {exercise.round.label} · {exercise.round.theme}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {switcher && (
          <div className="hidden items-center gap-1 rounded-full bg-nested p-1 text-label font-medium md:flex">
            {switcher.items.map((it) => (
              <Link
                key={it.label}
                href={it.href}
                className={cx(
                  "focus-ring rounded-full px-3 py-1",
                  it.label === switcher.active ? "bg-primary text-on-primary" : "text-muted hover:text-ink",
                )}
              >
                {it.label}
              </Link>
            ))}
          </div>
        )}
        <div className="hidden items-center gap-3 text-label whitespace-nowrap text-muted lg:flex">
          <span>
            Skenario <strong className="font-medium text-ink">{exercise.scenarioTime} WIT</strong>
          </span>
          <span>
            Sekarang <strong className="font-medium text-ink">{exercise.realTime} WIT</strong>
          </span>
        </div>
        <button
          type="button"
          className="focus-ring hidden h-9 items-center gap-1.5 rounded-button bg-nested px-3 text-label text-muted hover:text-ink md:inline-flex"
          aria-label="Cari (⌘K)"
        >
          <Search className="size-3.5" strokeWidth={1.75} aria-hidden />
          ⌘K
        </button>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-label font-semibold text-on-primary-soft">
            {initials}
          </span>
          <span className="hidden text-label whitespace-nowrap text-ink md:inline">{role}</span>
        </div>
      </div>
    </header>
  );
}

export function PriorityIsland({ text, time, href }: { text: string; time: string; href: string }) {
  return (
    <div className="pointer-events-none sticky top-[84px] z-20 -mt-1 flex justify-center">
      <div className="glass pointer-events-auto inline-flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-4">
        <span className="size-2.5 shrink-0 rounded-full bg-warning" aria-hidden />
        <span className="text-table font-medium text-ink">{text}</span>
        <span className="hidden text-label text-muted sm:inline">{time} WIT</span>
        <Link
          href={href}
          className="focus-ring rounded-full bg-primary px-3 py-1 text-label font-semibold text-on-primary"
        >
          Lihat
        </Link>
      </div>
    </div>
  );
}

export function Canvas({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <div className={cx("relative min-h-screen bg-canvas text-ink", dark && "dark")}>
      <div className="canvas-glow pointer-events-none fixed inset-0" aria-hidden />
      <div className="relative">{children}</div>
    </div>
  );
}
