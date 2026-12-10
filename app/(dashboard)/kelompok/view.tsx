"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, CheckCircle2, CircleDashed, Lock, Unlock } from "lucide-react";
import { AnimatedNumber } from "@/components/interactive";
import { Card, PageHeader, Pill, Ring, cx } from "@/components/ui";
import { groups, provinceLiaisons, scoreCategory, scoreTotal } from "@/lib/mock";
import { useStore } from "@/lib/store";

export function KelompokView() {
  const { s: st, toast } = useStore();
  const [hover, setHover] = useState<string | null>(null);
  const [present, setPresent] = useState<Record<string, boolean>>(() => Object.fromEntries(provinceLiaisons.map((p) => [p.name, p.present])));
  const sectorGroup = new Map<number, string>();
  groups.forEach((g) => g.sectors.forEach((s) => sectorGroup.set(s, g.id)));
  const live = (id: string) => {
    const ds = st.decisions.filter((d) => d.group === id);
    return {
      decisions: ds.length,
      completeness: ds.length ? Math.round(ds.reduce((a, d) => a + d.completeness, 0) / ds.length) : 0,
      openCoord: st.coords.filter((c) => c.from === id && (c.status === "Terbuka" || c.status === "Terlambat")).length,
    };
  };
  const hadir = Object.values(present).filter(Boolean).length;

  return (
    <>
      <PageHeader title="Kelompok & Sektor" subtitle="7 kelompok · 28 sektor · enam provinsi" />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((g) => {
          const v = live(g.id);
          const total = st.scores[g.id] ? scoreTotal(st.scores[g.id]) : null;
          const inner = (
          <>
            <header className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-button bg-primary-soft font-display text-h3 font-bold text-on-primary-soft">
                {g.id}
              </span>
              <h2 className="flex-1 font-display text-h3 leading-tight font-bold">{g.name}</h2>
              {g.id !== "G" && <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" strokeWidth={1.75} aria-hidden />}
            </header>
            {g.sectors.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {g.sectors.map((s) => (
                  <span key={s} className={cx("rounded-sm px-1.5 py-0.5 text-tiny font-medium transition-colors", hover === g.id ? "bg-primary text-on-primary" : "bg-nested")}>
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-label text-muted">Lintas sektor</span>
            )}
            {g.id !== "G" ? (
              <>
                <div className="grid grid-cols-3 gap-2 text-label">
                  <div className="nested px-2.5 py-2">
                    <p className="text-muted">Keputusan</p>
                    <p className="font-display text-h3 font-bold"><AnimatedNumber value={v.decisions} /></p>
                  </div>
                  <div className="nested px-2.5 py-2">
                    <p className="text-muted">Kelengkapan</p>
                    <Ring value={v.completeness} size={22} stroke={3} />
                  </div>
                  <div className="nested px-2.5 py-2">
                    <p className="text-muted">Koor. terbuka</p>
                    <p className={cx("font-display text-h3 font-bold", v.openCoord > 0 && "text-warning")}><AnimatedNumber value={v.openCoord} /></p>
                  </div>
                </div>
                {st.scoresOpen && total !== null ? (
                  <p className="fade-in inline-flex items-center gap-1.5 text-label text-eval">
                    <Unlock className="size-3.5" strokeWidth={1.75} aria-hidden /> Nilai {total.toFixed(1)} · {scoreCategory(total)}
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-1.5 text-label text-muted">
                    <Lock className="size-3.5" strokeWidth={1.75} aria-hidden /> Nilai belum dibuka
                  </p>
                )}
              </>
            ) : (
              <p className="text-label text-muted">Mengendalikan alur latihan dan mencatat penilaian.</p>
            )}
          </>
          );
          const cls = cx("card card-hover group flex flex-col gap-3 p-5 transition-shadow", hover === g.id && "ring-2 ring-primary/40");
          return g.id === "G" ? (
            <article key={g.id} className={cls}>{inner}</article>
          ) : (
            <Link key={g.id} href={`/keputusan?group=${g.id}`} className={cx(cls, "focus-ring")} onMouseEnter={() => setHover(g.id)} onMouseLeave={() => setHover(null)} aria-label={`Kelompok ${g.id}: ${g.name} — lihat keputusan`}>
              {inner}
            </Link>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_380px]">
        <Card title="28 sektor terwakili" action={<Pill tone="success" icon={CheckCircle2}>28/28 terwakili</Pill>}>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => (
              <div
                key={n}
                onMouseEnter={() => setHover(sectorGroup.get(n) ?? null)}
                onMouseLeave={() => setHover(null)}
                className={cx("nested flex items-center justify-between px-2.5 py-2 transition-colors duration-150", hover && hover === sectorGroup.get(n) && "bg-primary-soft text-on-primary-soft")}
              >
                <div>
                  <p className="font-display text-h3 leading-none font-bold">{n}</p>
                  <p className="mt-0.5 text-tiny text-muted">Kel. {sectorGroup.get(n)}</p>
                </div>
                <Check className="size-4 text-success" strokeWidth={2} aria-label="terwakili" />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Perwakilan provinsi" action={<span className="text-label text-muted tabular-nums">{hadir}/{provinceLiaisons.length} hadir</span>}>
          <ul className="flex flex-col divide-y divide-nested">
            {provinceLiaisons.map((p) => (
              <li key={p.name} className="flex items-center justify-between py-2.5 text-table">
                {p.name}
                <button
                  type="button"
                  className="focus-ring press rounded-full"
                  aria-pressed={present[p.name]}
                  onClick={() => {
                    setPresent((x) => ({ ...x, [p.name]: !x[p.name] }));
                    toast(`${p.name}: penghubung ${present[p.name] ? "ditandai belum hadir" : "hadir"}`, present[p.name] ? "warning" : "success");
                  }}
                >
                  {present[p.name] ? (
                    <Pill tone="success" icon={CheckCircle2}>Penghubung hadir</Pill>
                  ) : (
                    <Pill tone="warning" icon={CircleDashed}>Belum hadir · tandai</Pill>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
