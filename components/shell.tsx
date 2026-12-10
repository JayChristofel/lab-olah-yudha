"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, CircleUser, CornerDownLeft, LogOut, Menu, Moon, OctagonAlert, PanelLeftClose, PanelLeftOpen, Search, SlidersHorizontal, Sun } from "lucide-react";
import { ACCOUNTS, initialsOf } from "@/lib/accounts";
import { ROUND_LABELS, ROUND_THEMES, countdown, hhmm, useStore } from "@/lib/store";
import { LogoMark } from "./logo";
import { NavDrawer } from "./nav";
import { navGroups } from "./nav-items";
import { Modal, Switch, Toaster } from "./interactive";
import { Button, cx } from "./ui";

export { LogoMark };

const SHORT = ["Pembukaan", "I", "II", "III", "IV", "Selesai"];

export function LiveStepper({ big = false }: { big?: boolean }) {
  const { s, dispatch } = useStore();
  const shown = big ? s.roundIdx : (s.viewRound ?? s.roundIdx);
  return (
    <div role="group" aria-label="Babak latihan" className={cx("no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full bg-nested p-1 font-medium", big ? "text-[18px]" : "text-label")}>
      {SHORT.map((label, i) => {
        const active = i === shown;
        const live = i === s.roundIdx;
        const cls = cx("relative shrink-0 rounded-full whitespace-nowrap", big ? "px-4 py-1" : "px-2.5 py-0.5", active ? "text-on-primary" : live ? "text-primary" : i < s.roundIdx ? "text-success" : "text-muted");
        const inner = (
          <>
            {active && <motion.span layoutId={big ? "step-big" : "step"} className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative">{big ? label : ROUND_LABELS[i]}</span>
            {live && !active && <span className="relative ml-1 inline-block size-1.5 rounded-full bg-primary align-middle" aria-hidden />}
          </>
        );
        // layar proyektor hanya menampilkan babak berjalan
        return big ? (
          <span key={label} className={cls}>{inner}</span>
        ) : (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            title={live ? `${ROUND_LABELS[i]} (sedang berjalan)` : `Lihat ${ROUND_LABELS[i]}`}
            onClick={() => dispatch({ type: "view", idx: i })}
            className={cx(cls, "focus-ring press cursor-pointer hover:bg-surface pointer-coarse:min-h-9 pointer-coarse:min-w-9")}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

/** Panel melayang: tutup saat klik di luar atau tekan Escape */
function usePopover() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", out);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", out);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  return { open, setOpen, box };
}

/** Satu kapsul untuk babak, progres, dan jam; klik untuk melihat babak lain */
function RoundStatus() {
  const { s, dispatch } = useStore();
  const { open, setOpen, box } = usePopover();
  const router = useRouter();
  const pathname = usePathname();
  const shown = s.viewRound ?? s.roundIdx;
  const viewing = shown !== s.roundIdx;

  const pick = (i: number) => {
    dispatch({ type: "view", idx: i });
    setOpen(false);
    if (pathname !== "/ringkasan" && pathname !== "/skenario") router.push("/ringkasan");
  };
  const dot = s.run === "running" ? "live-dot bg-success text-success" : s.run === "paused" ? "bg-warning" : "bg-danger";

  return (
    <div ref={box} className="sm:relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`${ROUND_LABELS[shown]}${viewing ? " (sedang dilihat)" : ""}, waktu skenario ${hhmm(s.clock)} WIT. Pilih babak`}
        className={cx("focus-ring press flex h-10 items-center gap-2 rounded-button border px-2.5 sm:gap-3 sm:px-3 pointer-coarse:h-11", viewing ? "border-primary bg-primary-soft" : "border-nested bg-surface hover:bg-nested")}
      >
        <span className={cx("size-2 shrink-0 rounded-full", dot)} aria-hidden />
        <span className="flex flex-col items-start leading-none">
          <span className="text-label font-semibold whitespace-nowrap text-ink">
            <span className="hidden sm:inline">{ROUND_LABELS[shown]}</span>
            <span className="sm:hidden">{["Buka", "B-I", "B-II", "B-III", "B-IV", "Usai"][shown]}</span>
          </span>
          <span className="mt-1 hidden gap-0.5 sm:flex" aria-hidden>
            {SHORT.map((l, i) => (
              <span key={l} className={cx("h-1 w-3 rounded-full", i < s.roundIdx ? "bg-success" : i === s.roundIdx ? "bg-primary" : "bg-outline/30")} />
            ))}
          </span>
        </span>
        <span className="text-table font-semibold text-ink tabular-nums">{hhmm(s.clock)}</span>
        <ChevronDown className={cx("hidden size-4 text-muted transition-transform sm:block", open && "rotate-180")} strokeWidth={1.75} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute inset-x-2 top-full z-40 mt-1 rounded-card border border-nested bg-surface p-2 shadow-deep sm:inset-x-auto sm:right-0 sm:mt-2 sm:w-80"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            <div className="flex items-baseline justify-between px-2 pt-1 pb-2">
              <span className="text-label text-muted">Sisa {ROUND_LABELS[s.roundIdx].toLowerCase()}</span>
              <span className="font-display text-h3 font-bold tabular-nums">{countdown(s.roundEnd - s.clock)}</span>
            </div>
            <ul className="flex flex-col gap-0.5">
              {ROUND_LABELS.map((label, i) => (
                <li key={label}>
                  <button type="button" onClick={() => pick(i)} aria-pressed={i === shown} className={cx("focus-ring flex min-h-11 w-full items-center gap-3 rounded-button px-2 text-left", i === shown ? "bg-primary-soft" : "hover:bg-nested")}>
                    <span className={cx("flex size-6 shrink-0 items-center justify-center rounded-full", i < s.roundIdx ? "bg-success-soft text-success" : i === s.roundIdx ? "bg-primary text-on-primary" : "bg-nested text-muted")}>
                      {i < s.roundIdx ? <Check className="size-3.5" strokeWidth={2.5} aria-label="selesai" /> : <span className="text-tiny font-semibold">{i + 1}</span>}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block text-table font-semibold">{label}</span>
                      <span className="block truncate text-tiny text-muted">{ROUND_THEMES[i]}</span>
                    </span>
                    {i === s.roundIdx && <span className="text-tiny font-semibold text-primary">Berjalan</span>}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function useAccount() {
  const { s } = useStore();
  const { role } = ACCOUNTS[s.account];
  const name = s.names[s.account] || role;
  return { name, role, username: s.account, initials: initialsOf(name) };
}

function Avatar({ initials, className }: { initials: string; className?: string }) {
  return <span className={cx("flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-label font-semibold text-on-primary-soft", className)}>{initials}</span>;
}

type AccountPanel = "profile" | "prefs";

/** Profil di header; sub menu berisi hal yang menyangkut akun */
function UserMenu({ onOpen }: { onOpen: (panel: AccountPanel) => void }) {
  const { open, setOpen, box } = usePopover();
  const me = useAccount();
  const item = "focus-ring flex min-h-11 w-full items-center gap-3 rounded-button px-2 text-left text-table";
  const show = (panel: AccountPanel) => {
    setOpen(false);
    onOpen(panel);
  };

  return (
    <div ref={box} className="sm:relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={`Akun: ${me.name}`} className="focus-ring press flex h-10 items-center gap-2 rounded-button pl-1 hover:bg-nested sm:pr-2 pointer-coarse:h-11">
        <Avatar initials={me.initials} />
        <span className="hidden max-w-40 truncate text-table font-medium text-ink xl:inline">{me.name}</span>
        <ChevronDown className={cx("hidden size-4 text-muted transition-transform sm:block", open && "rotate-180")} strokeWidth={1.75} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute top-full right-2 z-40 mt-1 w-64 rounded-card border border-nested bg-surface p-2 shadow-deep sm:right-0 sm:mt-2"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            <div className="flex items-center gap-3 border-b border-nested px-2 pt-1 pb-3">
              <Avatar initials={me.initials} className="size-10" />
              <div className="min-w-0">
                <p className="truncate text-table font-semibold">{me.name}</p>
                <p className="truncate text-tiny text-muted">@{me.username} · {me.role}</p>
              </div>
            </div>
            <div className="py-1">
              <button type="button" onClick={() => show("profile")} className={cx(item, "hover:bg-nested")}>
                <CircleUser className="size-4" strokeWidth={1.75} aria-hidden /> Profil saya
              </button>
              <button type="button" onClick={() => show("prefs")} className={cx(item, "hover:bg-nested")}>
                <SlidersHorizontal className="size-4" strokeWidth={1.75} aria-hidden /> Preferensi
              </button>
            </div>
            <div className="border-t border-nested pt-1">
              <Link href="/masuk" className={cx(item, "text-danger hover:bg-danger-soft")}>
                <LogOut className="size-4" strokeWidth={1.75} aria-hidden /> Keluar
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProfileForm({ onDone }: { onDone: () => void }) {
  const { dispatch, toast } = useStore();
  const me = useAccount();
  const [name, setName] = useState(me.name);
  const valid = name.trim().length >= 3;
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        dispatch({ type: "rename", name: name.trim() });
        toast("Profil diperbarui", "success");
        onDone();
      }}
    >
      <div className="flex items-center gap-3">
        <Avatar initials={initialsOf(name) || me.initials} className="size-14 text-h3" />
        <h2 className="font-display text-h2 font-bold">Profil saya</h2>
      </div>
      <label className="flex flex-col gap-1 text-label text-muted">
        Nama tampilan
        <input autoFocus value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className="h-11 rounded-input border border-outline bg-surface px-3 text-body text-ink focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" />
        {!valid && <span className="text-danger" role="alert">Nama minimal 3 karakter.</span>}
      </label>
      <dl className="nested grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-4 py-3 text-table">
        <dt className="text-muted">Username</dt>
        <dd>{me.username}</dd>
        <dt className="text-muted">Peran</dt>
        <dd>{me.role}</dd>
      </dl>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>Batal</Button>
        <Button variant="primary" type="submit" disabled={!valid}>Simpan</Button>
      </div>
    </form>
  );
}

function AccountModals({ panel, onClose }: { panel: AccountPanel | null; onClose: () => void }) {
  const { s, dispatch } = useStore();
  return (
    <>
      <Modal open={panel === "profile"} onClose={onClose} label="Profil saya">
        <ProfileForm onDone={onClose} />
      </Modal>
      <Modal open={panel === "prefs"} onClose={onClose} label="Preferensi">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-h2 font-bold">Preferensi</h2>
          <Switch label="Tema gelap" checked={s.theme === "dark"} onChange={(v) => dispatch({ type: "theme", theme: v ? "dark" : "light" })} />
          <div className="max-lg:hidden">
            <Switch label="Ringkas sidebar" checked={s.sidebarMini} onChange={() => dispatch({ type: "sidebarMini" })} />
          </div>
          <Button variant="primary" onClick={onClose}>Selesai</Button>
        </div>
      </Modal>
    </>
  );
}

export function TopBar() {
  const { s, dispatch } = useStore();
  const [palette, setPalette] = useState(false);
  const [account, setAccount] = useState<AccountPanel | null>(null);
  const pathname = usePathname();
  const group = navGroups.find((g) => g.items.some((it) => it.href === pathname));
  const page = group?.items.find((it) => it.href === pathname)?.label ?? "Olah Yudha";

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const iconBtn = "focus-ring press inline-flex size-10 shrink-0 items-center justify-center rounded-button text-muted hover:bg-nested hover:text-ink pointer-coarse:size-11";
  const SideIcon = s.sidebarMini ? PanelLeftOpen : PanelLeftClose;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[var(--header-total)] shrink-0 items-center justify-between gap-2 border-b border-nested bg-surface px-2 pt-[env(safe-area-inset-top,0px)] sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <button type="button" onClick={() => dispatch({ type: "menu", open: true })} className={cx(iconBtn, "lg:hidden")} aria-label="Buka menu">
            <Menu className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
          <button type="button" onClick={() => dispatch({ type: "sidebarMini" })} className={cx(iconBtn, "mr-1 max-lg:hidden")} aria-label={s.sidebarMini ? "Lebarkan sidebar" : "Ringkas sidebar"} title={s.sidebarMini ? "Lebarkan sidebar" : "Ringkas sidebar"}>
            <SideIcon className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
          <p className="min-w-0 leading-tight">
            <span className="block truncate text-tiny text-muted">{group?.caption ?? "Laboratorium"}</span>
            <span className="block truncate font-display text-h3 font-bold text-ink">{page}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <RoundStatus />
          <button type="button" onClick={() => setPalette(true)} className={cx(iconBtn, "xl:w-56 xl:justify-start xl:gap-2 xl:border xl:border-nested xl:px-3 pointer-coarse:xl:w-56")} aria-label="Buka pencarian (Ctrl+K)">
            <Search className="size-[18px]" strokeWidth={1.75} aria-hidden />
            <span className="hidden flex-1 text-left text-table xl:inline">Cari…</span>
            <kbd className="hidden rounded-sm bg-nested px-1.5 font-mono text-tiny xl:inline">⌘K</kbd>
          </button>
          <button type="button" onClick={() => dispatch({ type: "theme", theme: s.theme === "dark" ? "light" : "dark" })} className={cx(iconBtn, "max-sm:hidden")} aria-label={s.theme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap"}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={s.theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                {s.theme === "dark" ? <Sun className="size-[18px]" strokeWidth={1.75} /> : <Moon className="size-[18px]" strokeWidth={1.75} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <UserMenu onOpen={setAccount} />
        </div>
      </header>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <NavDrawer />
      <AccountModals panel={account} onClose={() => setAccount(null)} />
    </>
  );
}

/* ───────── Palet perintah ⌘K ───────── */

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { s, dispatch } = useStore();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);

  const items = useMemo(() => {
    const pages = navGroups.flatMap((g) => g.items.map((it) => ({ label: it.label, hint: g.caption, href: it.href as string })));
    const decisions = s.decisions.map((d) => ({ label: `${d.id} · ${d.what}`, hint: "Keputusan", href: `/keputusan?id=${d.id}` }));
    const all = [...pages, ...decisions, { label: s.theme === "dark" ? "Tema terang" : "Tema gelap", hint: "Tampilan", href: "#theme" }];
    const t = q.trim().toLowerCase();
    return (t ? all.filter((x) => x.label.toLowerCase().includes(t)) : all).slice(0, 9);
  }, [q, s.decisions, s.theme]);

  const go = (href: string) => {
    if (href === "#theme") dispatch({ type: "theme", theme: s.theme === "dark" ? "light" : "dark" });
    else router.push(href);
    setQ("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} label="Pencarian" width={560}>
      <div className="-m-2 flex flex-col gap-2">
        <label className="flex items-center gap-2 border-b border-nested px-2 pb-3">
          <Search className="size-4 text-muted" strokeWidth={1.75} aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(items.length - 1, i + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
              if (e.key === "Enter" && items[idx]) go(items[idx].href);
            }}
            placeholder="Cari halaman, keputusan, atau perintah…"
            className="flex-1 bg-transparent text-body outline-none placeholder:text-muted"
            aria-label="Cari"
          />
          <kbd className="rounded-sm bg-nested px-1.5 font-mono text-tiny text-muted">Esc</kbd>
        </label>
        <ul className="flex max-h-[360px] flex-col overflow-y-auto" role="listbox">
          {items.length === 0 && <li className="px-3 py-6 text-center text-table text-muted">Tidak ada hasil untuk “{q}”.</li>}
          {items.map((it, i) => (
            <li key={it.href + it.label} role="option" aria-selected={i === idx}>
              <button
                type="button"
                onMouseEnter={() => setIdx(i)}
                onClick={() => go(it.href)}
                className={cx("flex w-full items-center justify-between gap-3 rounded-button px-3 py-2.5 text-left text-table", i === idx ? "bg-primary-soft text-on-primary-soft" : "text-ink")}
              >
                <span className="truncate">{it.label}</span>
                <span className="flex shrink-0 items-center gap-2 text-label text-muted">
                  {it.hint}
                  {i === idx && <CornerDownLeft className="size-3.5" strokeWidth={1.75} aria-hidden />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}

/* ───────── Pulau Prioritas ───────── */

export function PriorityIsland() {
  const { s, dispatch } = useStore();
  const [open, setOpen] = useState(false);

  const items = useMemo(() => {
    const list: { key: string; text: string; time: string; href: string }[] = [];
    s.decisions.filter((d) => d.needsDirection).forEach((d) => list.push({ key: `dir-${d.id}`, text: `${d.id} menunggu arahan pimpinan`, time: d.when, href: `/keputusan?id=${d.id}` }));
    s.coords.filter((c) => c.status === "Terlambat").forEach((c) => list.push({ key: `late-${c.id}`, text: `Koordinasi ${c.from} → ${c.to} terlambat${c.late ? ` ${c.late} mnt` : ""}`, time: c.due, href: "/koordinasi" }));
    s.decisions.filter((d) => !d.pic).forEach((d) => list.push({ key: `pic-${d.id}`, text: `${d.id} belum punya penanggung jawab`, time: d.when, href: `/keputusan?id=${d.id}` }));
    return list.filter((x) => !s.dismissedPriority.includes(x.key));
  }, [s.decisions, s.coords, s.dismissedPriority]);

  if (!s.hydrated || items.length === 0) return null;
  const first = items[0];

  return (
    <div className="pointer-events-none sticky top-[calc(var(--header-total)+0.5rem)] z-20 flex justify-center">
      <motion.div layout className="glass pointer-events-auto max-w-full overflow-hidden" style={{ borderRadius: open ? 22 : 999 }} transition={{ type: "spring", stiffness: 380, damping: 34 }}>
        {!open ? (
          <motion.div layout="position" className="flex items-center gap-2 py-1.5 pr-1.5 pl-3 sm:gap-3 sm:pl-4">
            <span className="live-dot size-2.5 shrink-0 rounded-full bg-warning text-warning" aria-hidden />
            <span className="min-w-0 truncate text-table font-medium text-ink">{first.text}</span>
            <span className="hidden text-label text-muted sm:inline">{first.time} WIT</span>
            {items.length > 1 && (
              <button type="button" onClick={() => setOpen(true)} className="focus-ring press inline-flex shrink-0 items-center gap-1 rounded-full bg-nested px-2.5 py-1 text-label font-medium text-ink pointer-coarse:min-h-9" aria-label={`Lihat ${items.length - 1} item lain`}>
                +{items.length - 1} <ChevronDown className="size-3.5" strokeWidth={1.75} aria-hidden />
              </button>
            )}
            <Link href={first.href} className="focus-ring press inline-flex shrink-0 items-center rounded-full bg-primary px-3 py-1 text-label font-semibold text-on-primary pointer-coarse:min-h-9">
              Lihat
            </Link>
          </motion.div>
        ) : (
          <motion.div layout="position" className="flex max-h-[60dvh] w-[min(520px,calc(100vw-24px))] flex-col overflow-y-auto gap-1 p-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between px-1 pb-1">
              <span className="text-label font-semibold text-ink">Perlu perhatian · {items.length}</span>
              <button type="button" onClick={() => setOpen(false)} className="focus-ring rounded-sm text-label text-primary">Ciutkan</button>
            </div>
            {items.map((it) => (
              <div key={it.key} className="flex items-center gap-3 rounded-[14px] bg-surface/60 px-3 py-2">
                <span className="size-2 shrink-0 rounded-full bg-warning" aria-hidden />
                <span className="min-w-0 flex-1 text-table text-ink">{it.text}</span>
                <span className="hidden text-label text-muted sm:inline">{it.time}</span>
                <Link href={it.href} onClick={() => setOpen(false)} className="focus-ring rounded-sm text-label font-semibold text-primary">Lihat</Link>
                <button type="button" onClick={() => dispatch({ type: "dismissPriority", key: it.key })} className="focus-ring rounded-sm text-label text-muted hover:text-ink">Tutup</button>
              </div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

/* ───────── Kanvas + overlay latihan dihentikan ───────── */

export function Canvas({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  const { s, dispatch } = useStore();
  const isDark = dark ?? s.theme === "dark";
  useEffect(() => {
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }, [isDark]);
  return (
    <div className={cx("relative min-h-dvh bg-canvas text-ink transition-colors duration-300", isDark && "dark")}>
      <div className="canvas-glow pointer-events-none fixed inset-0" aria-hidden />
      <div className="relative">{children}</div>
      <Toaster />
      <AnimatePresence>
        {s.run === "stopped" && (
          <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="alertdialog" aria-label="Latihan dihentikan" className="flex max-w-md flex-col items-center gap-3 rounded-shell bg-surface p-8 text-center shadow-deep" initial={{ scale: 0.94, y: 10 }} animate={{ scale: 1, y: 0 }}>
              <span className="flex size-14 items-center justify-center rounded-full bg-danger-soft text-danger">
                <OctagonAlert className="size-7" strokeWidth={1.75} aria-hidden />
              </span>
              <h2 className="font-display text-h1 font-bold">Latihan dihentikan</h2>
              <p className="text-body text-muted">Ini bukan bagian dari skenario.</p>
              <p className="text-label text-muted">Dihentikan oleh Operator · {hhmm(s.clock)} WIT</p>
              <button type="button" onClick={() => dispatch({ type: "run", run: "paused" })} className="focus-ring press mt-2 min-h-11 rounded-full bg-primary px-5 text-label font-semibold text-on-primary">
                Lanjutkan sebagai jeda
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
