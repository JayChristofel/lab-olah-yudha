"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ClipboardPlus,
  Clock,
  FileText,
  Flag,
  Gauge,
  OctagonAlert,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Send,
  SkipForward,
  Timer,
} from "lucide-react";
import { HoldButton, Modal, Switch, Tabs, TriChip } from "@/components/interactive";
import { AppShell } from "@/components/app-shell";
import { Button, Card, IdChip, Pill, Ring, cx } from "@/components/ui";
import { impactAspects, injects } from "@/lib/mock";
import { type Answer, type DecisionRec, ROUND_LABELS, completeness, hhmm, nextDecisionId, useStore } from "@/lib/store";

const GROUPS = ["A", "B", "C", "D", "E", "F"] as const;
const URGENCY = ["Tinggi", "Sedang", "Rendah"] as const;
const DOMAINS = ["Tidak relevan", "Penegakan hukum", "OMSP perbantuan", "Keputusan politik negara"] as const;
const ROUND_NO = ["", "I", "II", "III", "IV", ""];
const QUICK = [
  { label: "+ Keputusan", key: "D", icon: ClipboardPlus },
  { label: "+ Koordinasi", key: "K", icon: ArrowLeftRight },
  { label: "Indikator", key: "I", icon: Gauge },
  { label: "Perlu perhatian", key: "P", icon: Flag },
  { label: "Ringkasan", key: "R", icon: FileText },
];

const field =
  "min-h-11 w-full rounded-input border border-outline bg-surface px-3.5 text-table transition-shadow placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none";

type Form = {
  editing: string | null;
  group: (typeof GROUPS)[number];
  what: string;
  why: string;
  pic: string;
  when: string;
  measure: string;
  legal: string;
  risk: string;
  urgency: (typeof URGENCY)[number];
  domain: (typeof DOMAINS)[number];
  impacts: Answer[];
  needsDirection: boolean;
  reason: string;
};

const blank = (group: Form["group"] = "D"): Form => ({
  editing: null,
  group,
  what: "",
  why: "",
  pic: "",
  when: "",
  measure: "",
  legal: "",
  risk: "",
  urgency: "Sedang",
  domain: "Tidak relevan",
  impacts: Array(9).fill("Belum"),
  needsDirection: false,
  reason: "",
});

export function OperatorView() {
  const { s, dispatch, toast } = useStore();
  const [f, setF] = useState<Form>(blank);
  const [touched, setTouched] = useState(false);
  const [modal, setModal] = useState<null | "clock" | "coord" | "summary" | "round" | "indicator">(null);
  const whatRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const draft: Partial<DecisionRec> = {
    what: f.what,
    why: f.why,
    pic: f.pic || null,
    when: f.when,
    measure: f.measure,
    legal: f.legal,
    risk: f.risk,
    domain: f.domain,
    impacts: f.impacts,
  };
  const pct = completeness(draft);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const whatErr = touched && f.what.trim().length < 4;
  const reasonErr = touched && f.editing && !f.reason.trim();

  const save = useCallback(
    (andNew: boolean) => {
      setTouched(true);
      if (f.what.trim().length < 4 || (f.editing && !f.reason.trim())) {
        whatRef.current?.focus();
        return;
      }
      const prev = f.editing ? s.decisions.find((d) => d.id === f.editing) : undefined;
      const id = f.editing ?? nextDecisionId(s.decisions, f.group);
      const rec: DecisionRec = {
        ...(prev ?? {}),
        id,
        group: f.group,
        round: prev?.round ?? (ROUND_NO[s.roundIdx] || "II"),
        time: prev?.time ?? hhmm(s.clock),
        what: f.what.trim(),
        why: f.why.trim() || undefined,
        pic: f.pic.trim() || null,
        when: f.when.trim().replace(/\s*WIT$/i, "") || "—",
        measure: f.measure.trim() || undefined,
        legal: f.legal.trim() || undefined,
        risk: f.risk.trim() || undefined,
        urgency: f.urgency.toUpperCase() as DecisionRec["urgency"],
        domain: f.domain,
        impacts: f.impacts,
        needsDirection: f.needsDirection,
        completeness: pct,
        history: prev
          ? [...(prev.history ?? []), { at: hhmm(s.clock), by: "Operator", reason: f.reason.trim(), change: `Koreksi: “${prev.what}” diperbarui` }]
          : [],
      };
      dispatch({ type: "upsertDecision", d: rec });
      toast(prev ? `${id} dikoreksi` : `${id} tercatat · kelengkapan ${pct}%`, "success");
      setTouched(false);
      setF(andNew || prev ? blank(f.group) : { ...f, editing: id });
      if (andNew) setTimeout(() => whatRef.current?.focus(), 30);
    },
    [f, s.decisions, s.roundIdx, s.clock, pct, dispatch, toast],
  );

  const edit = (d: DecisionRec) => {
    setF({
      editing: d.id,
      group: d.group as Form["group"],
      what: d.what,
      why: d.why ?? "",
      pic: d.pic ?? "",
      when: d.when,
      measure: d.measure ?? "",
      legal: d.legal ?? "",
      risk: d.risk ?? "",
      urgency: (d.urgency.charAt(0) + d.urgency.slice(1).toLowerCase()) as Form["urgency"],
      domain: (DOMAINS as readonly string[]).includes(d.domain) ? (d.domain as Form["domain"]) : "Tidak relevan",
      impacts: d.impacts ?? Array(9).fill("Belum"),
      needsDirection: !!d.needsDirection,
      reason: "",
    });
    setTouched(false);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => whatRef.current?.focus(), 250);
  };

  // Pintasan keyboard: Ctrl+Enter simpan; D/K/I/P/R saat tidak sedang mengetik
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        save(e.shiftKey);
        return;
      }
      const t = e.target as HTMLElement;
      if (modal || e.ctrlKey || e.metaKey || e.altKey || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable) return;
      const key = e.key.toUpperCase();
      if (key === "D") { e.preventDefault(); setF(blank(f.group)); whatRef.current?.focus(); }
      if (key === "K") { e.preventDefault(); setModal("coord"); }
      if (key === "I") { e.preventDefault(); setModal("indicator"); }
      if (key === "P") { e.preventDefault(); setF((x) => ({ ...x, needsDirection: !x.needsDirection })); }
      if (key === "R") { e.preventDefault(); setModal("summary"); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [save, modal, f.group]);

  const runQuick = (key: string) => {
    if (key === "D") { setF(blank(f.group)); whatRef.current?.focus(); }
    if (key === "K") setModal("coord");
    if (key === "I") setModal("indicator");
    if (key === "P") set("needsDirection", !f.needsDirection);
    if (key === "R") setModal("summary");
  };

  const recent = useMemo(() => [...s.decisions].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 5), [s.decisions]);
  const runLabel = s.run === "running" ? "berjalan" : s.run === "paused" ? "dijeda" : "dihentikan";

  return (
    <AppShell>
        <div className="grid grid-cols-1 items-start gap-3 max-xl:pb-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
          <a href="#catat" className="focus-ring press fixed right-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-30 flex min-h-12 items-center rounded-full bg-primary px-5 text-table font-semibold text-on-primary shadow-deep lg:bottom-4 xl:hidden">Catat keputusan</a>
          <main className="stagger flex min-w-0 flex-col gap-3">
            <Card
              title="Kendali babak"
              action={
                <Pill tone={s.run === "running" ? "primary" : "warning"} icon={s.run === "running" ? Timer : Pause}>
                  {ROUND_LABELS[s.roundIdx]} · {runLabel} · <span className="tabular-nums">{hhmm(s.clock)}</span>
                </Pill>
              }
            >
              <div className="flex flex-wrap items-center gap-2">
                {s.run === "running" ? (
                  <Button icon={Pause} onClick={() => { dispatch({ type: "run", run: "paused" }); toast("Waktu skenario dijeda", "warning"); }}>Jeda waktu</Button>
                ) : (
                  <Button icon={Play} variant="primary" onClick={() => { dispatch({ type: "run", run: "running" }); toast("Waktu skenario berjalan lagi", "success"); }}>Lanjutkan</Button>
                )}
                <Button icon={Clock} onClick={() => setModal("clock")}>Setel waktu</Button>
                <Button variant="primary" icon={SkipForward} disabled={s.roundIdx >= ROUND_LABELS.length - 1} onClick={() => setModal("round")}>Babak berikutnya</Button>
                <span className="mx-2 hidden h-8 w-px bg-nested sm:block" aria-hidden />
                <div className="w-full sm:w-60 [&>button]:w-full [&>button]:justify-center">
                  <HoldButton onConfirm={() => dispatch({ type: "run", run: "stopped" })}>
                    <OctagonAlert className="size-4" strokeWidth={1.75} aria-hidden /> Tahan untuk menghentikan
                  </HoldButton>
                </div>
              </div>
            </Card>

            <Card title="Inject">
              <ul className="flex flex-col gap-2">
                {injects.map((i) => {
                  const st = s.injects[i.no] ?? "Terjadwal";
                  return (
                    <motion.li layout key={i.no} className="nested flex flex-wrap items-center gap-3 px-3 py-2.5 sm:px-4">
                      <span className="w-28 text-table font-semibold">Inj {i.no} · {i.at}</span>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={st} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                          {st === "Dibahas" ? <Pill tone="success" icon={CheckCircle2}>Dibahas</Pill> : st === "Dirilis" ? <Pill tone="primary" icon={Send}>Dirilis</Pill> : <Pill icon={Clock}>Terjadwal</Pill>}
                        </motion.span>
                      </AnimatePresence>
                      <span className="hidden flex-1 truncate text-label text-muted sm:block">{i.title}</span>
                      {st === "Dirilis" && <Button size="sm" className="ml-auto bg-surface shadow-card" onClick={() => { dispatch({ type: "inject", no: i.no, status: "Dibahas" }); toast(`Inject ${i.no} ditandai dibahas`, "success"); }}>Tandai dibahas</Button>}
                      {st === "Terjadwal" && <Button size="sm" variant="primary" className="ml-auto" onClick={() => { dispatch({ type: "inject", no: i.no, status: "Dirilis" }); toast(`Inject ${i.no} dirilis`, "info"); }}>Tandai dirilis</Button>}
                      {st === "Dibahas" && <button type="button" onClick={() => dispatch({ type: "inject", no: i.no, status: "Dirilis" })} className="focus-ring ml-auto rounded-sm text-label text-muted hover:text-ink" aria-label={`Batalkan status dibahas Inject ${i.no}`}><RotateCcw className="size-3.5" /></button>}
                    </motion.li>
                  );
                })}
              </ul>
            </Card>

            <Card title="Aksi cepat">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 2xl:grid-cols-5">
                {QUICK.map((q, i) => (
                  <button
                    key={q.key}
                    type="button"
                    onClick={() => runQuick(q.key)}
                    className={cx(
                      "focus-ring press flex min-h-14 items-center justify-between gap-2 rounded-full px-4 text-table font-semibold whitespace-nowrap transition-colors",
                      i === 0 ? "bg-primary text-on-primary" : "bg-nested hover:bg-primary-soft",
                      q.key === "P" && f.needsDirection && "bg-warning-soft text-warning",
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      <q.icon className="size-4" strokeWidth={1.75} aria-hidden />
                      {q.label}
                    </span>
                    <kbd className={cx("rounded-sm px-1.5 font-mono text-label", i === 0 ? "bg-white/20" : "bg-surface")}>{q.key}</kbd>
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Input terakhir" action={<Link href="/keputusan" className="focus-ring rounded-sm text-label font-medium text-primary hover:underline">Semua keputusan</Link>}>
              <ul className="flex flex-col divide-y divide-nested">
                <AnimatePresence initial={false}>
                  {recent.map((d) => (
                    <motion.li key={d.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={cx("flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-table sm:flex-nowrap", f.editing === d.id && "text-primary")}>
                      <span className="text-label text-muted tabular-nums">{d.time}</span>
                      <IdChip>{d.id}</IdChip>
                      <span className="order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1 sm:truncate">{d.what}</span>
                      <span className="ml-auto sm:ml-0"><Ring value={d.completeness} size={22} stroke={3} /></span>
                      <button type="button" onClick={() => edit(d)} className="focus-ring inline-flex items-center gap-1 rounded-sm text-label font-medium text-primary hover:underline">
                        <Pencil className="size-3.5" strokeWidth={1.75} aria-hidden /> Koreksi
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </Card>
          </main>

          {/* Formulir "Catat keputusan" */}
          <form
            ref={formRef}
            id="catat"
            onSubmit={(e) => { e.preventDefault(); save(false); }}
            className="card flex min-w-0 scroll-mt-24 flex-col gap-4 p-4 shadow-deep sm:p-5 xl:sticky xl:top-[calc(var(--header-total)+1rem)] xl:max-h-[calc(100dvh-var(--header-total)-2rem)] xl:overflow-y-auto"
            aria-label="Catat keputusan"
            noValidate
          >
            <header className="flex items-center justify-between">
              <h2 className="font-display text-h2 font-bold">
                {f.editing ? <>Koreksi <IdChip>{f.editing}</IdChip></> : "Catat keputusan"}
              </h2>
              {f.editing ? (
                <Button size="sm" variant="ghost" onClick={() => { setF(blank(f.group)); setTouched(false); }}>Batal koreksi</Button>
              ) : (
                <span className="text-label text-muted">ID berikutnya: <strong className="font-mono text-ink">{nextDecisionId(s.decisions, f.group)}</strong></span>
              )}
            </header>
            <div className="flex flex-wrap items-center gap-2">
              <div role="radiogroup" aria-label="Kelompok" className="flex flex-wrap gap-1.5">
                {GROUPS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={f.group === g}
                    disabled={!!f.editing}
                    onClick={() => set("group", g)}
                    className={cx("focus-ring press size-10 rounded-full text-table font-semibold transition-colors disabled:opacity-60", f.group === g ? "bg-primary text-on-primary" : "bg-nested hover:bg-primary-soft")}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <span className="ml-auto flex gap-1.5">
                <Pill tone="primary">{ROUND_LABELS[s.roundIdx]}</Pill>
                <Pill tone="primary">Inject {Object.entries(s.injects).filter(([, v]) => v !== "Terjadwal").length}</Pill>
              </span>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Apa <span className="text-danger">(wajib)</span></span>
              <input ref={whatRef} className={cx(field, whatErr && "border-danger focus:border-danger focus:ring-danger/20")} value={f.what} onChange={(e) => set("what", e.target.value)} placeholder="Mis. Posko layanan kesehatan bergerak di Kab. X" aria-invalid={whatErr || undefined} />
              {whatErr && <span className="fade-in text-label text-danger" role="alert">Isi keputusan minimal 4 karakter.</span>}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Mengapa</span>
              <input className={field} value={f.why} onChange={(e) => set("why", e.target.value)} placeholder="Alasan singkat" />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-label font-medium">Penanggung jawab</span>
                <input className={field} value={f.pic} onChange={(e) => set("pic", e.target.value)} placeholder="Dinkes Prov. (sim)" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label font-medium">Kapan</span>
                <input className={field} value={f.when} onChange={(e) => set("when", e.target.value)} placeholder="15.00 WIT" />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Ukuran keberhasilan</span>
              <input className={field} value={f.measure} onChange={(e) => set("measure", e.target.value)} placeholder="Mis. antrean turun di bawah 30 menit" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Risiko & mitigasi</span>
              <input className={field} value={f.risk} onChange={(e) => set("risk", e.target.value)} placeholder="Mis. keterlambatan logistik · jalur cadangan" />
            </label>
            <div className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Urgensi</span>
              <Tabs label="Urgensi" items={URGENCY} value={f.urgency} onChange={(v) => set("urgency", v)} full />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Ranah kewenangan</span>
              <Tabs label="Ranah kewenangan" items={DOMAINS} value={f.domain} onChange={(v) => set("domain", v)} size="sm" />
            </div>
            <AnimatePresence initial={false}>
              {f.domain !== "Tidak relevan" && (
                <motion.label initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col gap-1.5 overflow-hidden">
                  <span className="text-label font-medium">Dasar hukum</span>
                  <input className={field} value={f.legal} onChange={(e) => set("legal", e.target.value)} placeholder="Mis. Perpres (fiktif) No. 12/2026" />
                </motion.label>
              )}
            </AnimatePresence>
            <div className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Dampak masyarakat <span className="font-normal text-muted">· klik: Ya → Tidak → Belum</span></span>
              <div className="flex flex-wrap gap-1.5">
                {impactAspects.map((a, i) => (
                  <TriChip key={a} label={a} value={f.impacts[i]} onChange={(v) => set("impacts", f.impacts.map((x, j) => (j === i ? v : x)))} />
                ))}
              </div>
            </div>
            <div className="rounded-nested bg-nested px-3 py-2.5">
              <Switch checked={f.needsDirection} onChange={(v) => set("needsDirection", v)} label="Perlu arahan pimpinan" />
            </div>
            <AnimatePresence initial={false}>
              {f.editing && (
                <motion.label initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col gap-1.5 overflow-hidden">
                  <span className="text-label font-medium">Alasan koreksi <span className="text-danger">(wajib)</span></span>
                  <input className={cx(field, reasonErr && "border-danger")} value={f.reason} onChange={(e) => set("reason", e.target.value)} placeholder="Mis. salah ketik penanggung jawab" />
                </motion.label>
              )}
            </AnimatePresence>
            <footer className="flex items-center justify-between gap-3 border-t border-nested pt-4">
              <span className="flex items-center gap-2 text-label text-muted" aria-live="polite">
                <Ring value={pct} size={36} stroke={4} label={false} />
                <span><strong className="block text-table text-ink tabular-nums">{pct}%</strong>kelengkapan</span>
              </span>
              <div className="flex items-center gap-2">
                <Button type="submit">{f.editing ? "Simpan koreksi" : "Simpan"}</Button>
                {!f.editing && <Button variant="primary" onClick={() => save(true)}>Simpan & baru</Button>}
              </div>
            </footer>
            <p className="-mt-2 text-right text-tiny text-muted">Ctrl+Enter simpan · Ctrl+Shift+Enter simpan & baru</p>
          </form>
        </div>

      <ClockModal open={modal === "clock"} onClose={() => setModal(null)} />
      <RoundModal open={modal === "round"} onClose={() => setModal(null)} />
      <SummaryModal open={modal === "summary"} onClose={() => setModal(null)} />
      <CoordModal open={modal === "coord"} onClose={() => setModal(null)} defaultFrom={f.group} />
      <IndicatorModal open={modal === "indicator"} onClose={() => setModal(null)} />
    </AppShell>
  );
}

/* ───────── Modal-modal operator ───────── */

function ClockModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, dispatch, toast } = useStore();
  const [v, setV] = useState("");
  const val = v || hhmm(s.clock);
  const ok = /^([01]\d|2[0-3])\.[0-5]\d$/.test(val);
  return (
    <Modal open={open} onClose={onClose} label="Setel waktu skenario">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok) return;
          const [h, m] = val.split(".").map(Number);
          dispatch({ type: "setClock", clock: h * 3600 + m * 60 });
          toast(`Waktu skenario disetel ke ${val} WIT`, "info");
          setV("");
          onClose();
        }}
      >
        <h2 className="font-display text-h2 font-bold">Setel waktu skenario</h2>
        <input autoFocus value={val} onChange={(e) => setV(e.target.value)} inputMode="numeric" className={cx(field, "text-center font-display text-h1 tabular-nums", !ok && "border-danger")} aria-label="Waktu (hh.mm)" />
        {!ok && <p className="text-label text-danger">Format hh.mm, mis. 11.30</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" type="submit" disabled={!ok}>Setel</Button>
        </div>
      </form>
    </Modal>
  );
}

function RoundModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, dispatch, toast } = useStore();
  const next = ROUND_LABELS[Math.min(s.roundIdx + 1, ROUND_LABELS.length - 1)];
  return (
    <Modal open={open} onClose={onClose} label="Pindah babak">
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-h2 font-bold">Mulai {next}?</h2>
        <p className="text-table text-muted">{ROUND_LABELS[s.roundIdx]} akan ditutup. Semua layar peserta berpindah ke {next.toLowerCase()} dan waktu skenario melompat ke awal babak.</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" icon={SkipForward} onClick={() => { dispatch({ type: "nextRound" }); toast(`${next} dimulai`, "info"); onClose(); }}>Mulai {next}</Button>
        </div>
      </div>
    </Modal>
  );
}

function SummaryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, dispatch, toast } = useStore();
  const [text, setText] = useState(s.summary.text);
  return (
    <Modal open={open} onClose={onClose} label="Terbitkan ringkasan situasi" width={560}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim().length < 20) return;
          dispatch({ type: "summary", text: text.trim(), at: hhmm(s.clock) });
          toast("Ringkasan situasi diterbitkan ke dashboard", "success");
          onClose();
        }}
      >
        <h2 className="font-display text-h2 font-bold">Ringkasan situasi</h2>
        <textarea autoFocus rows={6} value={text} onChange={(e) => setText(e.target.value)} className={cx(field, "py-3 leading-relaxed")} aria-label="Isi ringkasan" />
        <p className="text-right text-label text-muted tabular-nums">{text.trim().length} karakter · minimal 20</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" type="submit" icon={Send} disabled={text.trim().length < 20}>Terbitkan</Button>
        </div>
      </form>
    </Modal>
  );
}

function CoordModal({ open, onClose, defaultFrom }: { open: boolean; onClose: () => void; defaultFrom: string }) {
  const { s, dispatch, toast } = useStore();
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState("F");
  const [topic, setTopic] = useState("");
  const ok = from !== to && topic.trim().length >= 4;
  return (
    <Modal open={open} onClose={onClose} label="Catat koordinasi" width={480}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok) return;
          dispatch({ type: "addCoord", c: { id: `K-${s.coords.length + 1}`, from, to, topic: topic.trim(), form: "dukungan sarana", due: hhmm(s.clock + 1800), status: "Terbuka" } });
          toast(`Koordinasi ${from} → ${to} tercatat`, "success");
          setTopic("");
          onClose();
        }}
      >
        <h2 className="font-display text-h2 font-bold">Catat koordinasi</h2>
        <div className="grid grid-cols-2 gap-3 text-label text-muted">
          <div className="flex flex-col gap-1">Dari<Tabs label="Dari" items={GROUPS} value={from as (typeof GROUPS)[number]} onChange={setFrom} size="sm" /></div>
          <div className="flex flex-col gap-1">Ke<Tabs label="Ke" items={GROUPS} value={to as (typeof GROUPS)[number]} onChange={setTo} size="sm" /></div>
        </div>
        <label className="flex flex-col gap-1 text-label text-muted">
          Topik
          <input autoFocus value={topic} onChange={(e) => setTopic(e.target.value)} className={field} placeholder="mis. Dukungan genset puskesmas" />
        </label>
        <p className="text-label text-muted">Tenggat otomatis 30 menit dari sekarang ({hhmm(s.clock + 1800)} WIT).</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" type="submit" disabled={!ok}>Catat</Button>
        </div>
      </form>
    </Modal>
  );
}

function IndicatorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useStore();
  const [prov, setProv] = useState("Papua");
  const [state, setState] = useState<"Normal" | "Tertekan" | "Kritis">("Tertekan");
  return (
    <Modal open={open} onClose={onClose} label="Perbarui indikator" width={480}>
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-h2 font-bold">Perbarui indikator provinsi</h2>
        <Tabs label="Provinsi" size="sm" items={["Papua Barat Daya", "Papua Barat", "Papua Tengah", "Papua", "Papua Pegunungan", "Papua Selatan"]} value={prov} onChange={setProv} />
        <Tabs label="Status" items={["Normal", "Tertekan", "Kritis"] as const} value={state} onChange={setState} />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" onClick={() => { toast(`Indikator ${prov}: ${state} · dikirim ke pengendali`, "info"); onClose(); }}>Kirim</Button>
        </div>
      </div>
    </Modal>
  );
}
