"use client";

import type { Username } from "./accounts";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import {
  coordinations as seedCoord,
  criteria as seedCriteria,
  decisions as seedDecisions,
  injects as seedInjects,
  scores as seedScores,
  type Decision,
} from "./mock";

/* ───────── Tipe ───────── */

export type Answer = "Ya" | "Tidak" | "Belum";
export type CoordStatus = "Terbuka" | "Diterima" | "Terlambat" | "Selesai";
export type InjectStatus = "Terjadwal" | "Dirilis" | "Dibahas";

export type DecisionRec = Decision & {
  why?: string;
  measure?: string;
  legal?: string;
  risk?: string;
  support?: string[];
  impacts?: Answer[];
  history?: { at: string; by: string; reason: string; change: string }[];
};

export type Coord = {
  id: string;
  from: string;
  to: string;
  topic: string;
  form: string;
  due: string;
  status: CoordStatus;
  late?: number;
};

export type Toast = { id: number; tone: "success" | "warning" | "danger" | "info"; text: string };
export type Note = { id: number; group: string; aspect: number; text: string; at: string };

type State = {
  hydrated: boolean;
  theme: "light" | "dark";
  run: "running" | "paused" | "stopped";
  roundIdx: number; // indeks ke phases (2 = Babak II)
  clock: number; // detik skenario sejak 00.00
  roundEnd: number; // detik skenario akhir babak aktif
  decisions: DecisionRec[];
  coords: Coord[];
  injects: Record<number, InjectStatus>;
  scores: Record<string, number[]>;
  scoresOpen: boolean;
  criteria: Record<string, boolean>;
  notes: Note[];
  toasts: Toast[];
  dismissedPriority: string[];
  /** babak yang sedang dilihat di dashboard; null = babak berjalan (tidak disimpan) */
  viewRound: number | null;
  /** akun yang masuk, dan nama tampilan yang diubah pengguna */
  account: Username;
  names: Partial<Record<Username, string>>;
  sidebarMini: boolean;
  /** laci menu (tidak disimpan) */
  menuOpen: boolean;
  summary: { text: string; at: string };
};

const ROUND_WINDOWS: [number, number][] = [
  [8 * 3600 + 20 * 60, 9 * 3600 + 15 * 60],
  [9 * 3600 + 15 * 60, 10 * 3600 + 15 * 60],
  [10 * 3600 + 30 * 60, 12 * 3600],
  [13 * 3600, 14 * 3600 + 30 * 60],
  [14 * 3600 + 45 * 60, 16 * 3600],
  [16 * 3600, 16 * 3600 + 50 * 60],
];

const seedImpacts = (n: number): Answer[] =>
  Array.from({ length: 9 }, (_, i) => (i < n ? "Ya" : i === n ? "Tidak" : "Belum"));

const initial: State = {
  hydrated: false,
  theme: "light",
  run: "running",
  roundIdx: 2,
  clock: 10 * 3600 + 51 * 60,
  roundEnd: ROUND_WINDOWS[2][1],
  decisions: seedDecisions.map((d, i) => ({
    ...d,
    why: i % 2 === 0 ? "Respons atas Inject 2" : undefined,
    measure: d.completeness > 80 ? "Indikator layanan pulih dalam 24 jam" : undefined,
    legal: d.domain === "Tidak relevan" ? undefined : "Perpres (fiktif) No. 12/2026",
    risk: d.completeness > 70 ? "Keterlambatan logistik · siapkan jalur cadangan" : undefined,
    impacts: seedImpacts(Math.round((d.completeness / 100) * 8)),
    history:
      d.id === "Kep-C-04"
        ? [{ at: "11.03", by: "Operator 2", reason: "Salah ketik PJ", change: "“Kominfo Kab.” → “Kominfo (sim)”" }]
        : [],
  })),
  coords: seedCoord.map((c, i) => ({ ...c, id: `K-${i + 1}`, late: "late" in c ? c.late : undefined })),
  injects: Object.fromEntries(seedInjects.map((i) => [i.no, i.status])) as Record<number, InjectStatus>,
  scores: seedScores,
  scoresOpen: false,
  criteria: Object.fromEntries(seedCriteria.filter((c) => !c.auto).map((c) => [c.label, "checked" in c ? !!c.checked : false])),
  notes: [],
  toasts: [],
  dismissedPriority: [],
  viewRound: null,
  account: "pimpinan",
  names: {},
  sidebarMini: false,
  menuOpen: false,
  summary: {
    at: "10.55",
    text: "Tekanan layanan kesehatan dan distribusi logistik meningkat di Papua dan Papua Tengah (fiktif) setelah Inject 2 dirilis. Kelompok D dan F telah menyiapkan posko layanan terpadu serta jalur distribusi alternatif. Dukungan logistik obat dari Kelompok F ke D masih terlambat dan perlu dipercepat sebelum babak berakhir.",
  },
};

/* ───────── Reducer ───────── */

type Action =
  | { type: "hydrate"; state: Partial<State> }
  | { type: "tick" }
  | { type: "theme"; theme: State["theme"] }
  | { type: "run"; run: State["run"] }
  | { type: "nextRound" }
  | { type: "view"; idx: number | null }
  | { type: "sidebarMini" }
  | { type: "menu"; open: boolean }
  | { type: "setClock"; clock: number }
  | { type: "summary"; text: string; at: string }
  | { type: "upsertDecision"; d: DecisionRec }
  | { type: "addCoord"; c: Coord }
  | { type: "coordStatus"; id: string; status: CoordStatus }
  | { type: "inject"; no: number; status: InjectStatus }
  | { type: "score"; group: string; aspect: number; value: number }
  | { type: "scoresOpen"; open: boolean }
  | { type: "criterion"; label: string; value: boolean }
  | { type: "note"; note: Note }
  | { type: "toast"; toast: Toast }
  | { type: "dismissToast"; id: number }
  | { type: "dismissPriority"; key: string }
  | { type: "login"; account: Username }
  | { type: "rename"; name: string }
  | { type: "reset" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "hydrate":
      return { ...s, ...a.state, hydrated: true, toasts: [] };
    case "tick":
      return s.run === "running" ? { ...s, clock: s.clock + 1 } : s;
    case "theme":
      return { ...s, theme: a.theme };
    case "run":
      return { ...s, run: a.run };
    case "setClock":
      return { ...s, clock: a.clock };
    case "summary":
      return { ...s, summary: { text: a.text, at: a.at } };
    case "sidebarMini":
      return { ...s, sidebarMini: !s.sidebarMini };
    case "menu":
      return { ...s, menuOpen: a.open };
    case "view":
      return { ...s, viewRound: a.idx === s.roundIdx ? null : a.idx };
    case "nextRound": {
      const idx = Math.min(s.roundIdx + 1, ROUND_WINDOWS.length - 1);
      return { ...s, viewRound: null, roundIdx: idx, clock: Math.max(s.clock, ROUND_WINDOWS[idx][0]), roundEnd: ROUND_WINDOWS[idx][1], run: "running" };
    }
    case "upsertDecision": {
      const exists = s.decisions.some((d) => d.id === a.d.id);
      return {
        ...s,
        decisions: exists ? s.decisions.map((d) => (d.id === a.d.id ? a.d : d)) : [a.d, ...s.decisions],
      };
    }
    case "addCoord":
      return { ...s, coords: [a.c, ...s.coords] };
    case "coordStatus":
      return { ...s, coords: s.coords.map((c) => (c.id === a.id ? { ...c, status: a.status } : c)) };
    case "inject":
      return { ...s, injects: { ...s.injects, [a.no]: a.status } };
    case "score": {
      const row = [...(s.scores[a.group] ?? [3, 3, 3, 3, 3, 3, 3])];
      row[a.aspect] = a.value;
      return { ...s, scores: { ...s.scores, [a.group]: row } };
    }
    case "scoresOpen":
      return { ...s, scoresOpen: a.open };
    case "criterion":
      return { ...s, criteria: { ...s.criteria, [a.label]: a.value } };
    case "note":
      return { ...s, notes: [a.note, ...s.notes] };
    case "toast":
      return { ...s, toasts: [...s.toasts.slice(-3), a.toast] };
    case "dismissToast":
      return { ...s, toasts: s.toasts.filter((t) => t.id !== a.id) };
    case "dismissPriority":
      return { ...s, dismissedPriority: [...s.dismissedPriority, a.key] };
    case "login":
      return { ...s, account: a.account };
    case "rename":
      return { ...s, names: { ...s.names, [s.account]: a.name } };
    case "reset":
      return { ...initial, hydrated: true, theme: s.theme, sidebarMini: s.sidebarMini, account: s.account, names: s.names };
  }
}

/* ───────── Konteks ───────── */

const KEY = "loy-dashboard-v1";
const PERSIST: (keyof State)[] = [
  "theme", "run", "roundIdx", "clock", "roundEnd", "decisions", "coords", "injects", "scores", "scoresOpen", "criteria", "notes", "dismissedPriority", "summary", "sidebarMini", "account", "names",
];

type Ctx = { s: State; dispatch: (a: Action) => void; toast: (text: string, tone?: Toast["tone"]) => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, initial);
  const toastId = useRef(0);

  // Muat dari localStorage setelah mount (hindari hydration mismatch)
  useEffect(() => {
    let saved: Partial<State> = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    } catch {}
    dispatch({ type: "hydrate", state: saved });
  }, []);

  useEffect(() => {
    if (!s.hydrated) return;
    const out = Object.fromEntries(PERSIST.map((k) => [k, s[k]]));
    localStorage.setItem(KEY, JSON.stringify(out));
  }, [s]);

  // Jam skenario berjalan per detik
  useEffect(() => {
    const t = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(t);
  }, []);

  const toast = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = ++toastId.current;
    dispatch({ type: "toast", toast: { id, text, tone } });
    setTimeout(() => dispatch({ type: "dismissToast", id }), 4200);
  }, []);

  const value = useMemo(() => ({ s, dispatch, toast }), [s, toast]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore di luar StoreProvider");
  return c;
}

/* ───────── Turunan ───────── */

export const hhmm = (sec: number) => {
  const h = Math.floor(sec / 3600) % 24;
  const m = Math.floor((sec % 3600) / 60);
  return `${String(h).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
};

export const countdown = (sec: number) => {
  const v = Math.max(0, sec);
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const ss = v % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}` : `${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
};

export const ROUND_LABELS = ["Pembukaan", "Babak I", "Babak II", "Babak III", "Babak IV", "Selesai"];
export const ROUND_THEMES = ["Pembukaan", "Situasi awal dan konsolidasi", "Tekanan lintas sektor", "Dampak nasional dan eksternal", "Keputusan terpadu dan pemulihan", "Presentasi dan penutupan"];

/** Kelengkapan = 70 × (unsur terisi / 7) + 30 × (aspek dijawab Ya/Tidak / 9) — implementation-plan §6.3 */
export function completeness(d: Partial<DecisionRec>) {
  const legalOk = d.domain === "Tidak relevan" || !!d.legal?.trim();
  const units = [d.what, d.why, d.pic, d.when, d.measure, legalOk ? "ok" : "", d.risk].filter((x) => !!x && String(x).trim()).length;
  const answered = (d.impacts ?? []).filter((x) => x === "Ya" || x === "Tidak").length;
  return Math.round(70 * (units / 7) + 30 * (answered / 9));
}

export function nextDecisionId(decisions: DecisionRec[], group: string) {
  const n = decisions.filter((d) => d.group === group).map((d) => Number(d.id.split("-")[2]) || 0);
  return `Kep-${group}-${String(Math.max(0, ...n) + 1).padStart(2, "0")}`;
}
