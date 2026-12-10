"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect } from "react";
import { ArrowLeftRight, ClipboardCheck, LayoutDashboard, Menu, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { LogoMark } from "./logo";
import { navGroups } from "./nav-items";
import { cx } from "./ui";

/** Jumlah yang perlu ditangani, per halaman */
function useBadges(): Record<string, { n: number; label: string }> {
  const { s } = useStore();
  if (!s.hydrated) return {};
  return {
    "/keputusan": { n: s.decisions.filter((d) => d.needsDirection || !d.pic).length, label: "perlu ditindak" },
    "/koordinasi": { n: s.coords.filter((c) => c.status === "Terlambat").length, label: "terlambat" },
  };
}

function NavList({ mini, onNavigate, id }: { mini: boolean; onNavigate?: () => void; id: string }) {
  const pathname = usePathname();
  const badges = useBadges();
  return (
    <nav aria-label="Navigasi utama" className="flex flex-col gap-4">
      {navGroups.map((g) => (
        <div key={g.caption}>
          {mini ? (
            <span className="mx-auto mb-2 block h-px w-6 bg-nested" aria-hidden />
          ) : (
            <p className="mb-1 px-3 text-label font-medium text-muted">{g.caption}</p>
          )}
          <ul className="flex flex-col gap-0.5">
            {g.items.map((it) => {
              const active = pathname === it.href;
              const Icon = it.icon;
              const badge = badges[it.href]?.n ? badges[it.href] : null;
              const name = badge ? `${it.label}, ${badge.n} ${badge.label}` : it.label;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    aria-label={name}
                    title={mini ? name : undefined}
                    className={cx(
                      "focus-ring press group relative flex min-h-10 items-center gap-3 rounded-button text-table transition-colors duration-150 pointer-coarse:min-h-11",
                      mini ? "justify-center" : "px-3",
                      active ? "font-semibold text-on-primary-soft" : "text-muted hover:bg-nested hover:text-ink",
                    )}
                  >
                    {active && (
                      <motion.span layoutId={`${id}-active`} className="absolute inset-0 rounded-button bg-primary-soft" transition={{ type: "spring", stiffness: 450, damping: 36 }}>
                        <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-primary" />
                      </motion.span>
                    )}
                    <Icon className={cx("relative shrink-0", mini ? "size-5" : "size-[18px]", active && "text-primary")} strokeWidth={1.75} aria-hidden />
                    {!mini && <span className="relative flex-1 truncate">{it.label}</span>}
                    {badge &&
                      (mini ? (
                        <span className="absolute top-2 right-3 size-2 rounded-full bg-warning" aria-hidden />
                      ) : (
                        <span className="relative min-w-5 rounded-full bg-warning-soft px-1.5 text-center text-tiny font-semibold text-warning tabular-nums" aria-hidden>
                          {badge.n}
                        </span>
                      ))}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Isi sidebar — dipakai sidebar desktop dan laci ponsel */
function RailBody({ mini = false, onNavigate, onClose, id }: { mini?: boolean; onNavigate?: () => void; onClose?: () => void; id: string }) {
  return (
    <div className="flex h-full flex-col">
      <div className={cx("flex h-[var(--header-h)] shrink-0 items-center gap-2.5 border-b border-nested", mini ? "justify-center" : "px-4")}>
        <Link href="/ringkasan" onClick={onNavigate} aria-label="Laboratorium Olah Yudha, ke Ringkasan" className="focus-ring flex min-w-0 items-center gap-2.5 rounded-button">
          <LogoMark size={34} />
          {!mini && (
            <span className="min-w-0 font-display leading-tight font-bold">
              <span className="block truncate text-label text-muted">Laboratorium</span>
              <span className="block truncate text-h3 text-ink">Olah Yudha</span>
            </span>
          )}
        </Link>
        {onClose && (
          <button type="button" autoFocus onClick={onClose} className="focus-ring press ml-auto inline-flex size-11 items-center justify-center rounded-button text-muted hover:bg-nested hover:text-ink" aria-label="Tutup menu">
            <X className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </div>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        <NavList mini={mini} onNavigate={onNavigate} id={id} />
      </div>
    </div>
  );
}

/** Sidebar desktop menempel di tepi kiri; diringkas menjadi ikon lewat tombol di header */
export function Sidebar() {
  const { s } = useStore();
  const mini = s.sidebarMini;
  return (
    <aside
      className={cx(
        "sticky top-0 z-40 hidden h-dvh shrink-0 overflow-hidden border-r border-nested bg-surface transition-[width] duration-300 ease-out lg:block",
        mini ? "w-[76px]" : "w-[256px]",
      )}
    >
      <div className={cx("h-full", mini ? "w-[76px]" : "w-[256px]")}>
        <RailBody mini={mini} id="side" />
      </div>
    </aside>
  );
}

/** Laci menu untuk ponsel/tablet */
export function NavDrawer() {
  const { s, dispatch } = useStore();
  const close = useCallback(() => dispatch({ type: "menu", open: false }), [dispatch]);

  useEffect(() => {
    if (!s.menuOpen) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [s.menuOpen, close]);

  return (
    <AnimatePresence>
      {s.menuOpen && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-y-0 left-0 z-50 w-[min(288px,86vw)] pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] bg-surface text-ink shadow-deep"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
          >
            <RailBody onNavigate={close} onClose={close} id="drawer" />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

const dock = [
  { href: "/ringkasan", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/keputusan", label: "Keputusan", icon: ClipboardCheck },
  { href: "/koordinasi", label: "Koordinasi", icon: ArrowLeftRight },
];

/** Dock bawah untuk ponsel/tablet, menempel di tepi bawah */
export function MobileDock() {
  const pathname = usePathname();
  const { s, dispatch } = useStore();
  const item = "focus-ring press relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-button text-tiny";
  const inDock = dock.some((d) => d.href === pathname);
  return (
    <nav aria-label="Navigasi ponsel" className="fixed inset-x-0 bottom-0 z-30 flex gap-1 border-t border-nested bg-surface px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom,0px))] lg:hidden">
      {dock.map((it) => {
        const active = pathname === it.href;
        const Icon = it.icon;
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={cx(item, active ? "font-semibold text-primary" : "text-muted")}>
            {active && <motion.span layoutId="dock-active" className="absolute top-[-4px] h-[3px] w-8 rounded-full bg-primary" />}
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
            <span>{it.label}</span>
          </Link>
        );
      })}
      <button type="button" onClick={() => dispatch({ type: "menu", open: true })} aria-expanded={s.menuOpen} className={cx(item, !inDock ? "font-semibold text-primary" : "text-muted")}>
        <Menu className="size-5" strokeWidth={1.75} aria-hidden />
        <span>Menu</span>
      </button>
    </nav>
  );
}
