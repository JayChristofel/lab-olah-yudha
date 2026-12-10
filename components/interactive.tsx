"use client";

import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { cx } from "./ui";

const ease = [0.2, 0, 0, 1] as const;

/* ───────── Tab / segmented dengan indikator geser ───────── */

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  tone = "primary",
  size = "md",
  label,
  className,
  full,
}: {
  items: readonly T[];
  value: T;
  onChange: (v: T) => void;
  tone?: "primary" | "eval";
  size?: "sm" | "md" | "lg";
  label: string;
  className?: string;
  full?: boolean;
}) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cx("no-scrollbar relative flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-nested p-1 font-medium", size === "lg" ? "text-table" : "text-label", className)}
      onKeyDown={(e) => {
        const i = items.indexOf(value);
        if (e.key === "ArrowRight") onChange(items[(i + 1) % items.length]);
        if (e.key === "ArrowLeft") onChange(items[(i - 1 + items.length) % items.length]);
      }}
    >
      {items.map((it) => {
        const active = it === value;
        return (
          <button
            key={it}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(it)}
            className={cx(
              "focus-ring press relative shrink-0 rounded-full whitespace-nowrap transition-colors duration-200 pointer-coarse:min-h-9 pointer-coarse:min-w-9",
              size === "sm" ? "px-2.5 py-0.5" : size === "lg" ? "px-4 py-2" : "px-3 py-1",
              full && "flex-1",
              active ? (tone === "eval" ? "text-white" : "text-on-primary") : "text-muted hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId={`tab-${id}`}
                className={cx("absolute inset-0 rounded-full", tone === "eval" ? "bg-eval" : "bg-primary")}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{it}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────── Angka yang menghitung naik ───────── */

export function AnimatedNumber({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const prev = useRef(0);
  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const fmt = (v: number) => v.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (reduce) {
      el.textContent = fmt(value);
      return;
    }
    const c = animate(prev.current, value, { duration: 0.9, ease, onUpdate: (v) => (el.textContent = fmt(v)) });
    prev.current = value;
    return () => c.stop();
  }, [value, inView, decimals, suffix, reduce]);
  return (
    <span ref={ref} className="tabular-nums">
      {value.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/* ───────── Laci samping ───────── */

export function Drawer({
  open,
  onClose,
  children,
  label,
  width = 480,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-ink/10 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="card fixed top-0 right-0 bottom-0 z-50 flex flex-col overflow-hidden !rounded-none pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] shadow-deep"
            style={{ width: `min(${width}px, 100vw)` }}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1, transition: { duration: 0.28, ease } }}
            exit={{ x: 40, opacity: 0, transition: { duration: 0.16, ease: [0.3, 0, 1, 1] } }}
          >
            <button
              type="button"
              onClick={onClose}
              className="focus-ring press absolute top-4 right-4 z-10 rounded-button p-2 text-muted hover:bg-nested hover:text-ink"
              aria-label="Tutup"
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ───────── Modal ───────── */

export function Modal({ open, onClose, children, label, width = 420 }: { open: boolean; onClose: () => void; children: ReactNode; label: string; width?: number }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/20 p-3 pt-[8dvh] sm:p-4 sm:pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="w-full min-w-0 rounded-shell bg-surface p-4 shadow-deep sm:p-6"
            style={{ maxWidth: width }}
            initial={{ y: 12, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1, transition: { duration: 0.24, ease } }}
            exit={{ y: 8, scale: 0.98, opacity: 0, transition: { duration: 0.14 } }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ───────── Kotak kode 6 digit ───────── */

export function CodeInput({ value, onChange, tone = "primary", autoFocus }: { value: string; onChange: (v: string) => void; tone?: "primary" | "eval"; autoFocus?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  return (
    <div className="flex justify-between gap-1.5 sm:gap-2" onPaste={(e) => {
      const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
      if (t) { e.preventDefault(); onChange(t); refs.current[Math.min(5, t.length)]?.focus(); }
    }}>
      {Array.from({ length: 6 }, (_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          autoFocus={autoFocus && i === 0}
          inputMode="numeric"
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          value={value[i] ?? ""}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            const arr = value.padEnd(6, " ").split("");
            arr[i] = d || " ";
            onChange(arr.join("").trimEnd());
            if (d) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i]) refs.current[i - 1]?.focus();
          }}
          className={cx(
            "h-14 w-full max-w-12 min-w-0 rounded-input border border-outline bg-surface text-center font-display text-h2 font-bold focus:ring-2 focus:outline-none",
            tone === "eval" ? "focus:border-eval focus:ring-eval/20" : "focus:border-primary focus:ring-primary/20",
          )}
        />
      ))}
    </div>
  );
}

/* ───────── Tombol tahan (aksi berbahaya) ───────── */

export function HoldButton({ onConfirm, children, ms = 1500 }: { onConfirm: () => void; children: ReactNode; ms?: number }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = () => {
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      onConfirm();
    }, ms);
  };
  const stop = () => {
    setHolding(false);
    if (timer.current) clearTimeout(timer.current);
  };
  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !holding && start()}
      onKeyUp={stop}
      className="focus-ring relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-button bg-danger px-4 text-label font-semibold whitespace-nowrap text-white select-none"
      aria-describedby="hold-hint"
    >
      <motion.span
        className="absolute inset-y-0 left-0 bg-black/25"
        initial={false}
        animate={{ width: holding ? "100%" : "0%" }}
        transition={{ duration: holding ? ms / 1000 : 0.2, ease: "linear" }}
        aria-hidden
      />
      <span className="relative inline-flex items-center gap-2">{children}</span>
      <span id="hold-hint" className="sr-only">Tahan 1,5 detik untuk mengonfirmasi</span>
    </button>
  );
}

/* ───────── Sakelar ───────── */

export function Switch({ checked, onChange, label, showLabel = true }: { checked: boolean; onChange: (v: boolean) => void; label: string; showLabel?: boolean }) {
  const track = (
    <span className={cx("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200", checked ? "bg-primary" : "bg-outline/40")}>
      <motion.span className="size-5 rounded-full bg-surface shadow" animate={{ x: checked ? 22 : 2 }} transition={{ type: "spring", stiffness: 600, damping: 35 }} />
    </span>
  );
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={showLabel ? undefined : label}
      onClick={() => onChange(!checked)}
      className={cx("focus-ring flex items-center gap-3 rounded-button text-left", showLabel && "w-full justify-between")}
    >
      {showLabel && <span className="text-table text-ink">{label}</span>}
      {track}
    </button>
  );
}

/* ───────── Toast ───────── */

const toastIcon = { success: CheckCircle2, warning: AlertTriangle, danger: OctagonAlert, info: Info };
const toastTone = { success: "text-success", warning: "text-warning", danger: "text-danger", info: "text-info" };

export function Toaster() {
  const { s, dispatch } = useStore();
  return (
    <div className="pointer-events-none fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] z-[60] flex w-[min(360px,calc(100vw-32px))] flex-col gap-2 lg:bottom-4" aria-live="polite">
      <AnimatePresence initial={false}>
        {s.toasts.map((t) => {
          const Icon = toastIcon[t.tone];
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.26, ease } }}
              exit={{ opacity: 0, x: 24, transition: { duration: 0.16 } }}
              className="glass pointer-events-auto flex items-start gap-3 rounded-[18px] px-4 py-3"
              role="status"
            >
              <Icon className={cx("mt-0.5 size-4 shrink-0", toastTone[t.tone])} strokeWidth={1.75} aria-hidden />
              <span className="flex-1 text-table text-ink">{t.text}</span>
              <button type="button" onClick={() => dispatch({ type: "dismissToast", id: t.id })} className="focus-ring rounded-sm text-muted hover:text-ink" aria-label="Tutup notifikasi">
                <X className="size-4" strokeWidth={1.75} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/** Tombol tiga keadaan Ya → Tidak → Belum */
export function TriChip({ label, value, onChange }: { label: string; value: "Ya" | "Tidak" | "Belum"; onChange: (v: "Ya" | "Tidak" | "Belum") => void }) {
  const next = { Ya: "Tidak", Tidak: "Belum", Belum: "Ya" } as const;
  const cls = { Ya: "bg-success-soft text-success", Tidak: "bg-nested text-muted", Belum: "bg-warning-soft text-warning" };
  return (
    <button
      type="button"
      onClick={() => onChange(next[value])}
      className={cx("focus-ring press rounded-full px-2.5 py-1 text-label font-medium transition-colors", cls[value])}
      aria-label={`${label}: ${value}. Klik untuk mengubah`}
    >
      {label} · {value}
    </button>
  );
}

/* ───────── Chip filter (toggle) ───────── */

export function FilterChip({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: ReactNode; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        "focus-ring press inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-label font-medium transition-colors duration-150",
        active ? "bg-primary text-on-primary shadow-card" : "bg-surface text-ink shadow-card hover:bg-nested",
      )}
    >
      {children}
      {count !== undefined && (
        <span className={cx("rounded-full px-1.5 text-tiny tabular-nums", active ? "bg-on-primary/20" : "bg-nested text-muted")}>{count}</span>
      )}
    </button>
  );
}

/* ───────── Kotak pencarian ───────── */

export function SearchBox({ value, onChange, placeholder, label, className }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; className?: string }) {
  return (
    <label className={cx("relative w-full sm:w-auto", className)}>
      <span className="sr-only">{label}</span>
      <svg className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full pointer-coarse:h-11 rounded-input border border-outline bg-surface pr-3 pl-9 text-table transition-shadow placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none sm:w-56"
      />
    </label>
  );
}

/* ───────── Keadaan kosong ───────── */

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="fade-in flex flex-col items-center gap-2 py-10 text-center text-table text-muted">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="text-outline" aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5M8 11h6" />
      </svg>
      <p>{children}</p>
      {action}
    </div>
  );
}
