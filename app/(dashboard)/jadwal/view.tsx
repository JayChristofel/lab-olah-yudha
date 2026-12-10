"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Check, CheckCircle2, CircleDashed, Minus, Plus } from "lucide-react";
import { AnimatedNumber } from "@/components/interactive";
import { Bar, Card, PageHeader, Pill, Ring, cx } from "@/components/ui";
import { personnel, prepChecklist, rundown } from "@/lib/mock";
import { countdown, hhmm, useStore } from "@/lib/store";

const sec = (t: string) => {
  const [h, m] = t.split(".").map(Number);
  return h * 3600 + m * 60;
};

export function JadwalView() {
  const { s: st, toast } = useStore();
  const [prep, setPrep] = useState<Record<string, boolean>>(() => Object.fromEntries(prepChecklist.map((p) => [p.at, true])));
  const [staff, setStaff] = useState(() => personnel.map((p) => p.have));
  const activeIdx = rundown.reduce((acc, r, i) => (sec(r.at) <= st.clock ? i : acc), 0);
  const next = rundown[activeIdx + 1];
  const prepDone = Object.values(prep).filter(Boolean).length;
  const stateOf = (i: number) => (i < activeIdx ? "done" : i === activeIdx ? "active" : "todo");
  return (
    <>
      <PageHeader title="Jadwal & persiapan" subtitle="Rundown hari H dan kesiapan personel" />
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-12">
        <Card
          title="Rundown hari H"
          className="xl:col-span-7"
          action={next ? <span className="text-label text-muted">Berikutnya <strong className="text-ink">{next.label}</strong> dalam <strong className="text-ink tabular-nums">{countdown(sec(next.at) - st.clock)}</strong></span> : null}
        >
          <ol className="relative flex flex-col">
            {rundown.map((r0, i) => {
              const r = { ...r0, state: stateOf(i) };
              return (
              <li key={r.at + r.label} className="relative flex gap-4 pb-1">
                <div className="flex w-12 shrink-0 justify-end pt-2.5 text-label font-medium text-muted">{r.at}</div>
                <div className="relative flex flex-col items-center">
                  <span
                    className={cx(
                      "z-10 mt-2 flex size-6 items-center justify-center rounded-full",
                      r.state === "done" && "bg-success-soft text-success",
                      r.state === "active" && "bg-primary text-on-primary ring-4 ring-primary-soft",
                      r.state === "todo" && "border-2 border-nested bg-surface",
                    )}
                  >
                    {r.state === "done" && <Check className="size-3.5" strokeWidth={2.5} aria-label="selesai" />}
                    {r.state === "active" && <span className="live-dot size-2 rounded-full bg-on-primary text-on-primary" />}
                  </span>
                  {i < rundown.length - 1 && (
                    <span className="relative w-0.5 flex-1 bg-nested">
                      {r.state === "done" && <motion.span className="absolute inset-x-0 top-0 bg-success/50" initial={{ height: 0 }} animate={{ height: "100%" }} transition={{ duration: 0.4, delay: i * 0.05 }} />}
                    </span>
                  )}
                </div>
                <div
                  className={cx(
                    "mb-1 flex flex-1 flex-wrap items-center justify-between gap-2 rounded-nested px-3 py-2 transition-colors duration-500",
                    r.state === "active" && "bg-primary-soft",
                  )}
                >
                  <span className={cx("text-table", r.state === "todo" ? "text-muted" : "font-medium text-ink")}>{r.label}</span>
                  {r.state === "active" ? (
                    <span className="text-label font-semibold text-on-primary-soft">Sedang berlangsung · {hhmm(st.clock)}</span>
                  ) : (
                    "note" in r && r.note && <span className="text-label text-warning">{r.note}</span>
                  )}
                </div>
              </li>
              );
            })}
          </ol>
        </Card>

        <div className="flex flex-col gap-3 xl:col-span-5">
          <Card
            title="Persiapan H-7 sampai H"
            action={
              prepDone === prepChecklist.length ? (
                <Pill tone="success" icon={CheckCircle2}>{prepDone}/{prepChecklist.length} selesai</Pill>
              ) : (
                <Pill tone="warning" icon={CircleDashed}>{prepDone}/{prepChecklist.length} selesai</Pill>
              )
            }
          >
            <div className="flex items-start gap-4">
              <Ring value={Math.round((prepDone / prepChecklist.length) * 100)} size={72} stroke={8} label={false} />
              <ul className="flex flex-1 flex-col gap-1.5">
                {prepChecklist.map((p) => (
                  <li key={p.at}>
                    <label className="-mx-2 flex cursor-pointer items-center gap-2 rounded-button px-2 py-1 text-table transition-colors hover:bg-nested">
                      <span className="w-8 text-label font-semibold text-muted">{p.at}</span>
                      <span className={cx("flex-1 transition-colors", !prep[p.at] && "text-muted")}>{p.label}</span>
                      <input type="checkbox" className="peer sr-only" checked={prep[p.at]} onChange={() => setPrep((x) => ({ ...x, [p.at]: !x[p.at] }))} />
                      <span className={cx("flex size-5 items-center justify-center rounded-[6px] border-2 transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40", prep[p.at] ? "border-success bg-success text-white" : "border-outline")}>
                        {prep[p.at] && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card title="Personel">
            <ul className="flex flex-col gap-3">
              {personnel.map((p0, idx) => {
                const p = { ...p0, have: staff[idx] };
                const full = p.have >= p.need;
                const adj = (d: number) => {
                  setStaff((x) => x.map((v, j) => (j === idx ? Math.max(0, Math.min(p.need + 3, v + d)) : v)));
                  if (d > 0 && p.have + 1 === p.need) toast(`${p.role}: kebutuhan terpenuhi`, "success");
                };
                return (
                  <li key={p.role} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-table">
                      <span className="flex-1">{p.role}</span>
                      <button type="button" onClick={() => adj(-1)} className="focus-ring press flex size-7 items-center justify-center rounded-full bg-nested text-muted hover:text-ink" aria-label={`Kurangi ${p.role}`}><Minus className="size-3.5" /></button>
                      <span className={cx("w-10 text-center font-semibold tabular-nums", full ? "text-success" : "text-warning")}>
                        <AnimatedNumber value={p.have} />/{p.need}
                      </span>
                      <button type="button" onClick={() => adj(1)} className="focus-ring press flex size-7 items-center justify-center rounded-full bg-nested text-muted hover:text-ink" aria-label={`Tambah ${p.role}`}><Plus className="size-3.5" /></button>
                    </div>
                    <Bar value={p.have} max={p.need} tone={full ? "success" : "warning"} />
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
