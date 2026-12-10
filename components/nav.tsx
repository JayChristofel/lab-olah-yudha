"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Award,
  CalendarDays,
  ClipboardCheck,
  FileCheck,
  GitBranch,
  HeartHandshake,
  LayoutDashboard,
  MoreHorizontal,
  Users,
} from "lucide-react";
import { cx } from "./ui";

export const navGroups = [
  {
    caption: "Situasi",
    items: [
      { href: "/ringkasan", label: "Ringkasan", icon: LayoutDashboard },
      { href: "/skenario", label: "Skenario & Inject", icon: GitBranch },
      { href: "/kelompok", label: "Kelompok & Sektor", icon: Users },
    ],
  },
  {
    caption: "Hasil",
    items: [
      { href: "/keputusan", label: "Keputusan", icon: ClipboardCheck },
      { href: "/koordinasi", label: "Koordinasi", icon: ArrowLeftRight },
      { href: "/dampak", label: "Dampak Masyarakat", icon: HeartHandshake },
    ],
  },
  {
    caption: "Mutu",
    items: [
      { href: "/evaluasi", label: "Evaluasi", icon: Award },
      { href: "/jadwal", label: "Jadwal & Persiapan", icon: CalendarDays },
      { href: "/produk", label: "Produk & Kriteria", icon: FileCheck },
    ],
  },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="glass sticky top-[88px] hidden h-[calc(100vh-100px)] w-[248px] shrink-0 flex-col justify-between rounded-shell p-4 lg:flex">
      <nav aria-label="Navigasi utama" className="flex flex-col gap-5">
        {navGroups.map((g) => (
          <div key={g.caption}>
            <p className="mb-1.5 px-3 text-label text-muted">{g.caption}</p>
            <ul className="flex flex-col gap-1">
              {g.items.map((it) => {
                const active = pathname === it.href;
                const Icon = it.icon;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "focus-ring flex items-center gap-2.5 rounded-button px-3 py-2 text-table transition-colors duration-[120ms]",
                        active
                          ? "bg-primary-soft font-medium text-on-primary-soft"
                          : "text-muted hover:bg-nested hover:text-ink",
                      )}
                    >
                      <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-2 border-t border-nested px-3 pt-3 text-label text-success">
        <span className="size-2 rounded-full bg-success" aria-hidden />
        Tersambung · 1 dtk
      </div>
    </aside>
  );
}

const dock = [
  { href: "/ringkasan", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/keputusan", label: "Keputusan", icon: ClipboardCheck },
  { href: "/koordinasi", label: "Koordinasi", icon: ArrowLeftRight },
  { href: "/skenario", label: "Lainnya", icon: MoreHorizontal },
];

/** Dock bawah melayang untuk ponsel (S15) */
export function MobileDock() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi ponsel"
      className="glass fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-shell p-1.5 lg:hidden"
    >
      {dock.map((it) => {
        const active = pathname === it.href;
        const Icon = it.icon;
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cx(
              "focus-ring flex min-w-16 flex-col items-center gap-0.5 rounded-[18px] px-3 py-1.5 text-tiny",
              active ? "bg-primary-soft font-semibold text-on-primary-soft" : "text-muted",
            )}
          >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
