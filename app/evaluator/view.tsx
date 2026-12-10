"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { AnimatedNumber, Tabs } from "@/components/interactive";
import { AppShell } from "@/components/app-shell";
import { Button, Card, cx } from "@/components/ui";
import { rubric, scoreCategory, scoreTotal } from "@/lib/mock";
import { ROUND_LABELS, hhmm, useStore } from "@/lib/store";

const GROUPS = ["A", "B", "C", "D", "E", "F"] as const;
const ROUNDS = ["Babak I", "Babak II"] as const;
const DESCRIPTORS = [
  "Tidak tampak; kelompok belum menunjukkan aspek ini.",
  "Tampak sebagian kecil dan belum konsisten.",
  "Cukup; tampak di sebagian keputusan dengan bukti terbatas.",
  "Baik; tampak di sebagian besar keputusan dan didukung bukti.",
  "Sangat baik; konsisten, tepat waktu, dan tercermin jelas dalam keputusan.",
];

export function EvaluatorView() {
  const { s, dispatch, toast } = useStore();
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("C");
  const [round, setRound] = useState<(typeof ROUNDS)[number]>(ROUND_LABELS[s.roundIdx] === "Babak I" ? "Babak I" : "Babak II");
  const [expanded, setExpanded] = useState<number | null>(2);
  const [aspect, setAspect] = useState(2);
  const [note, setNote] = useState("");
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const values = useMemo(() => s.scores[group] ?? [3, 3, 3, 3, 3, 3, 3], [s.scores, group]);
  const total = scoreTotal(values);
  const notes = s.notes.filter((n) => n.group === group);

  const score = (i: number, v: number) => {
    dispatch({ type: "score", group, aspect: i, value: v });
    setExpanded(i);
  };
  const saveNote = () => {
    if (!note.trim()) return;
    dispatch({ type: "note", note: { id: Date.now(), group, aspect, text: note.trim(), at: hhmm(s.clock) } });
    toast(`Catatan disimpan · ${group} · ${rubric[aspect].short}`, "success");
    setNote("");
  };

  // Pintasan: 1–7 pilih aspek, N fokus catatan, panah kiri/kanan ubah skor aspek aktif
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA"].includes(t.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-7]$/.test(e.key)) { setAspect(Number(e.key) - 1); setExpanded(Number(e.key) - 1); }
      if (e.key.toLowerCase() === "n") { e.preventDefault(); noteRef.current?.focus(); }
      if (e.key === "ArrowRight" && expanded !== null) dispatch({ type: "score", group, aspect: expanded, value: Math.min(5, values[expanded] + 1) });
      if (e.key === "ArrowLeft" && expanded !== null) dispatch({ type: "score", group, aspect: expanded, value: Math.max(1, values[expanded] - 1) });
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [expanded, group, values, dispatch]);

  return (
    <AppShell>
      <div className="flex w-full flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h1 className="font-display text-h1 font-bold">
            Penilaian · Kelompok{" "}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={group} className="inline-block text-eval" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.18 }}>
                {group}
              </motion.span>
            </AnimatePresence>{" "}
            · {round}
          </h1>
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
            <Tabs label="Kelompok" items={GROUPS} value={group} onChange={setGroup} tone="eval" size="lg" />
            <Tabs label="Babak" items={ROUNDS} value={round} onChange={setRound} tone="eval" />
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <ul className="flex flex-col divide-y divide-nested">
              {rubric.map((r, i) => {
                const open = expanded === i;
                return (
                  <li key={r.key} className="flex flex-col gap-3 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => { setExpanded(open ? null : i); setAspect(i); }}
                        aria-expanded={open}
                        className="focus-ring flex min-h-11 flex-1 basis-56 items-center gap-3 rounded-sm text-left"
                      >
                        <motion.span animate={{ rotate: open ? 0 : -90 }} transition={{ duration: 0.18 }}>
                          <ChevronDown className="size-4 text-muted" strokeWidth={1.75} aria-hidden />
                        </motion.span>
                        <span className="text-table font-medium">
                          <kbd className="mr-1.5 rounded-sm bg-nested px-1 font-mono text-tiny text-muted">{i + 1}</kbd>
                          {r.label} <span className="text-muted">· {r.weight}%</span>
                        </span>
                      </button>
                      <div className="relative flex gap-1 rounded-[16px] bg-nested p-1" role="radiogroup" aria-label={r.label}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={values[i] === n}
                            onClick={() => score(i, n)}
                            className={cx("focus-ring press relative size-11 rounded-button sm:size-12 text-body font-semibold transition-colors", values[i] === n ? "text-white" : "text-muted hover:bg-surface")}
                          >
                            {values[i] === n && <motion.span layoutId={`score-${r.key}`} className="absolute inset-0 rounded-button bg-eval" transition={{ type: "spring", stiffness: 500, damping: 34 }} />}
                            <span className="relative">{n}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
                          <div className="flex flex-col sm:ml-7 gap-2 rounded-nested bg-eval-soft px-4 py-3">
                            <p className="text-label font-semibold text-eval">Deskriptor skor {values[i]}</p>
                            <p className="text-table">{DESCRIPTORS[values[i] - 1]}</p>
                            <p className="inline-flex items-center gap-1.5 text-label text-muted">
                              <FileText className="size-3.5" strokeWidth={1.75} aria-hidden /> Bukti: {notes.filter((n) => n.aspect === i).length} catatan
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </Card>

          <div className="flex flex-col gap-3 xl:sticky xl:top-[calc(var(--header-total)+1rem)]">
            <Card title="Catatan cepat">
              <textarea
                ref={noteRef}
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveNote(); } }}
                placeholder={`Pengamatan untuk ${rubric[aspect].short.toLowerCase()}…`}
                className="w-full rounded-input border border-outline bg-surface p-3 text-table focus:border-eval focus:ring-2 focus:ring-eval/20 focus:outline-none"
                aria-label="Catatan pengamatan"
              />
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Aspek catatan">
                {rubric.map((r, i) => (
                  <button
                    key={r.key}
                    type="button"
                    role="radio"
                    aria-checked={aspect === i}
                    onClick={() => setAspect(i)}
                    className={cx("focus-ring press rounded-full px-2.5 py-1 text-label font-medium transition-colors", aspect === i ? "bg-eval text-white" : "bg-nested text-muted hover:text-ink")}
                  >
                    {i + 1} · {r.short}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-tiny text-muted">Pintasan 1–7 · N · Enter · ←/→ skor</span>
                <Button variant="eval" onClick={saveNote} disabled={!note.trim()}>Simpan</Button>
              </div>
              {notes.length > 0 && (
                <ul className="flex max-h-48 flex-col gap-1.5 overflow-y-auto border-t border-nested pt-3">
                  <AnimatePresence initial={false}>
                    {notes.map((n) => (
                      <motion.li key={n.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="nested px-3 py-2 text-table">
                        <p>{n.text}</p>
                        <p className="text-label text-muted">{rubric[n.aspect].short} · {n.at}</p>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </Card>
            <Card title="Nilai sementara">
              <p className="font-display text-display font-bold text-eval tabular-nums"><AnimatedNumber value={total} decimals={1} /></p>
              <p className="text-table text-muted">
                {scoreCategory(total)} · {s.scoresOpen ? "sudah dibuka untuk peninjau" : "belum dibuka untuk peninjau"}
              </p>
            </Card>
          </div>
        </div>
        </div>
    </AppShell>
  );
}
