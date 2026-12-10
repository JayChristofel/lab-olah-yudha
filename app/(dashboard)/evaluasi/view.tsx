"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AlertTriangle, LockKeyhole, ShieldCheck, Unlock } from "lucide-react";
import { AnimatedNumber, CodeInput, Modal } from "@/components/interactive";
import { Button, Card, PageHeader, Pill, cx } from "@/components/ui";
import { fmt, rubric, scoreCategory, scoreTotal, scoreTrend } from "@/lib/mock";
import { useStore } from "@/lib/store";

const weightColors = ["#7E22CE", "#9333EA", "#A855F7", "#C084FC", "#6D28D9", "#8B5CF6", "#D8B4FE"];

export function EvaluasiView() {
  const { s, dispatch, toast } = useStore();
  const scores = s.scores;
  const open = s.scoresOpen;
  const [auth, setAuth] = useState(false);
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  const [col, setCol] = useState<number | null>(null);
  const [cell, setCell] = useState<{ g: string; i: number }>({ g: "C", i: 0 });
  const totals = Object.entries(scores).map(([g, v]) => ({ g, total: scoreTotal(v) }));
  const cellV = scores[cell.g]?.[cell.i] ?? 0;
  const hide = (x: React.ReactNode) => (open ? x : <span className="select-none blur-[6px]" aria-label="tersembunyi">88,8</span>);

  const confirm = (v: string) => {
    if (v.length < 6) return;
    // Simulasi autentikator: kode apa pun selain 000000 diterima
    if (v === "000000") {
      setErr(true);
      setCode("");
      return;
    }
    dispatch({ type: "scoresOpen", open: true });
    toast("Nilai dibuka untuk peninjau dan layar besar", "success");
    setAuth(false);
    setCode("");
  };
  return (
    <>
      <PageHeader title="Evaluasi" subtitle="Rubrik tujuh aspek · skala 1–5 · nilai = Σ (skor / 5) × bobot" />

      <motion.section layout className={cx("card flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors duration-300", open ? "bg-success-soft" : "bg-eval-soft")}>
        <div className="flex items-center gap-3">
          <span className={cx("flex size-10 items-center justify-center rounded-full bg-surface", open ? "text-success" : "text-eval")}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={String(open)} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                {open ? <Unlock className="size-5" strokeWidth={1.75} aria-hidden /> : <LockKeyhole className="size-5" strokeWidth={1.75} aria-hidden />}
              </motion.span>
            </AnimatePresence>
          </span>
          <div>
            <p className="text-body font-semibold text-ink">{open ? "Nilai terbuka untuk peninjau dan layar besar" : "Nilai masih tertutup untuk peninjau dan layar besar"}</p>
            <p className="text-label text-muted">{open ? "Dibuka dengan konfirmasi autentikator" : "Perlu konfirmasi autentikator"}</p>
          </div>
        </div>
        {open ? (
          <Button onClick={() => { dispatch({ type: "scoresOpen", open: false }); toast("Nilai ditutup kembali", "info"); }}>Tutup nilai</Button>
        ) : (
          <Button variant="eval" onClick={() => { setErr(false); setAuth(true); }}>Buka nilai</Button>
        )}
      </motion.section>

      <Modal open={auth} onClose={() => setAuth(false)} label="Konfirmasi autentikator" width={420}>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-eval-soft text-eval"><ShieldCheck className="size-6" strokeWidth={1.75} aria-hidden /></span>
          <div>
            <h2 className="font-display text-h2 font-bold">Konfirmasi autentikator</h2>
            <p className="text-table text-muted">Masukkan 6 digit dari aplikasi autentikator untuk membuka nilai.</p>
          </div>
          <motion.div animate={err ? { x: [0, -8, 8, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}>
            <CodeInput value={code} tone="eval" autoFocus onChange={(v) => { setErr(false); setCode(v); if (v.length === 6) confirm(v); }} />
          </motion.div>
          {err ? <p className="text-label text-danger" role="alert">Kode tidak valid. Coba lagi.</p> : <p className="text-label text-muted">Simulasi: kode 6 digit apa pun diterima, kecuali 000000.</p>}
          <Button variant="ghost" onClick={() => setAuth(false)}>Batal</Button>
        </div>
      </Modal>

      <Card title="Bobot aspek">
        <div className="flex h-9 gap-1">
          {rubric.map((r, i) => (
            <div
              key={r.key}
              onMouseEnter={() => setCol(i)}
              onMouseLeave={() => setCol(null)}
              className={cx("flex cursor-default items-center justify-center overflow-hidden rounded-[10px] px-0.5 md:px-2 text-label font-semibold whitespace-nowrap text-white transition-all duration-200", col !== null && col !== i && "opacity-40", col === i && "-translate-y-0.5 shadow-card")}
              style={{ width: `${r.weight}%`, background: weightColors[i] }}
              title={`${r.short} ${r.weight}%`}
            >
              <span className="truncate max-md:hidden">{r.short} {r.weight}%</span>
              <span className="md:hidden">{r.weight}</span>
            </div>
          ))}
        </div>
        {/* ponsel: keterangan warna karena bilah terlalu sempit untuk nama aspek */}
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-label md:hidden">
          {rubric.map((r, i) => (
            <li key={r.key} className="flex items-center gap-1.5">
              <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: weightColors[i] }} aria-hidden />
              <span className="text-muted">{r.short}</span>
              <span className="ml-auto font-medium tabular-nums">{r.weight}%</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card title="Nilai akhir per kelompok">
          <div className="flex flex-col gap-3">
            {totals.map(({ g, total }) => (
              <div key={g} className="flex items-center gap-3">
                <span className="w-4 font-display text-h3 font-bold">{g}</span>
                <div className="relative h-4 flex-1 rounded-full bg-nested">
                  <motion.div className="h-full rounded-full bg-eval" initial={{ width: 0 }} animate={{ width: open ? `${total}%` : "0%" }} transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }} />
                  {[60, 70, 80, 90].map((m) => (
                    <span key={m} className="absolute -top-1 -bottom-1 w-px bg-outline/60" style={{ left: `${m}%` }} aria-hidden />
                  ))}
                </div>
                <span className="w-16 text-right text-table whitespace-nowrap sm:w-36">
                  {hide(<><strong className="font-semibold"><AnimatedNumber value={total} decimals={1} /></strong> <span className="hidden sm:inline"> · {scoreCategory(total)}</span></>)}
                </span>
              </div>
            ))}
            <div className="flex pr-16 pl-7 text-tiny text-muted sm:pr-36">
              <div className="relative h-3 flex-1">
                {[60, 70, 80, 90].map((m) => (
                  <span key={m} className="absolute -translate-x-1/2" style={{ left: `${m}%` }}>{m}</span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card title="Tren antarbabak" action={<span className="text-label text-muted">Babak I → Babak II</span>}>
          <svg viewBox="0 0 320 170" className={cx("w-full transition-[filter] duration-500", !open && "blur-[5px]")} role="img" aria-label={open ? "Tren nilai per kelompok" : "Tren nilai tersembunyi"}>
            {[60, 70, 80, 90].map((v) => {
              const y = 160 - ((v - 55) / 45) * 150;
              return (
                <g key={v}>
                  <line x1="30" x2="250" y1={y} y2={y} stroke="var(--nested)" strokeWidth="1" />
                  <text x="22" y={y + 4} fontSize="10" textAnchor="end" fill="var(--muted)">{v}</text>
                </g>
              );
            })}
            <text x="50" y="168" fontSize="10" fill="var(--muted)" textAnchor="middle">Babak I</text>
            <text x="230" y="168" fontSize="10" fill="var(--muted)" textAnchor="middle">Babak II</text>
            {Object.entries(scoreTrend).map(([g, [a, b]], i) => {
              const y1 = 160 - ((a - 55) / 45) * 150;
              const y2 = 160 - ((b - 55) / 45) * 150;
              return (
                <g key={g}>
                  <motion.line x1="50" y1={y1} x2="230" y2={y2} stroke={weightColors[i]} strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: [0.2, 0, 0, 1] }} />
                  <circle cx="50" cy={y1} r="3" fill={weightColors[i]} />
                  <circle cx="230" cy={y2} r="3" fill={weightColors[i]} />
                  <text x="240" y={y2 + 4} fontSize="11" fill="var(--ink)" fontWeight="600">{g} {b}</text>
                </g>
              );
            })}
          </svg>
        </Card>
      </div>

      <Card
        title="Matriks skor"
        action={
          <motion.span key={`${cell.g}${cell.i}${cellV}`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="rounded-nested bg-ink px-2.5 py-1 text-label text-canvas tabular-nums">
            {cell.g} · {rubric[cell.i].short}: ({cellV} / 5) × {rubric[cell.i].weight} = {fmt((cellV / 5) * rubric[cell.i].weight)}
          </motion.span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr>
                <th className="px-2 py-2 text-left text-label font-medium text-muted">Kelompok</th>
                {rubric.map((r) => (
                  <th key={r.key} className={cx("px-2 py-2 text-center text-label font-medium transition-colors", col === rubric.indexOf(r) ? "text-eval" : "text-muted")}>
                    {r.short}
                    <span className="block text-tiny">{r.weight}%</span>
                  </th>
                ))}
                <th className="px-2 py-2 text-right text-label font-medium text-muted">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(scores).map(([g, vals]) => (
                <tr key={g}>
                  <td className="px-2 py-1.5 text-table font-semibold">{g}</td>
                  {vals.map((v, i) => {
                    const flag = g === "E" && i === 1;
                    return (
                      <td key={i} className="px-1 py-1 text-center">
                        <button
                          type="button"
                          onClick={() => setCell({ g, i })}
                          onMouseEnter={() => { setCell({ g, i }); setCol(i); }}
                          onMouseLeave={() => setCol(null)}
                          aria-label={`${g}, ${rubric[i].short}: ${v}`}
                          className={cx(
                            "focus-ring inline-flex h-9 w-full min-w-12 items-center justify-center gap-1 rounded-nested text-table font-semibold transition-transform duration-150 hover:scale-105",
                            flag ? "bg-warning-soft text-warning ring-1 ring-warning" : "bg-eval-soft text-eval",
                            cell.g === g && cell.i === i && "ring-2 ring-eval",
                            col !== null && col !== i && "opacity-50",
                          )}
                          style={!flag && !(col !== null && col !== i) ? { opacity: 0.55 + v * 0.09 } : undefined}
                        >
                          {v}
                          {flag && <AlertTriangle className="size-3.5" strokeWidth={1.75} aria-label="Perlu kalibrasi" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 text-right text-table font-semibold tabular-nums">{hide(fmt(scoreTotal(vals)))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pill tone="warning" icon={AlertTriangle} className="max-w-full self-start !whitespace-normal">Perlu kalibrasi · Kelompok E, Kecepatan (selisih evaluator 2 poin)</Pill>
      </Card>
    </>
  );
}
