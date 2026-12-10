import type { Metadata } from "next";
import { AlertTriangle, LockKeyhole } from "lucide-react";
import { Button, Card, PageHeader, Pill, cx } from "@/components/ui";
import { fmt, rubric, scoreCategory, scoreTotal, scoreTrend, scores } from "@/lib/mock";

export const metadata: Metadata = { title: "Evaluasi" };

const weightColors = ["#7E22CE", "#9333EA", "#A855F7", "#C084FC", "#6D28D9", "#8B5CF6", "#D8B4FE"];

export default function EvaluasiPage() {
  const totals = Object.entries(scores).map(([g, v]) => ({ g, total: scoreTotal(v) }));
  return (
    <>
      <PageHeader title="Evaluasi" subtitle="Rubrik tujuh aspek · skala 1–5 · nilai = Σ (skor / 5) × bobot" />

      <section className="card flex flex-wrap items-center justify-between gap-3 bg-eval-soft px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-surface text-eval">
            <LockKeyhole className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <div>
            <p className="text-body font-semibold text-ink">Nilai masih tertutup untuk peninjau dan layar besar</p>
            <p className="text-label text-muted">Perlu konfirmasi autentikator</p>
          </div>
        </div>
        <Button variant="eval">Buka nilai</Button>
      </section>

      <Card title="Bobot aspek">
        <div className="flex h-9 gap-1">
          {rubric.map((r, i) => (
            <div
              key={r.key}
              className="flex items-center justify-center overflow-hidden rounded-[10px] px-2 text-label font-semibold whitespace-nowrap text-white"
              style={{ width: `${r.weight}%`, background: weightColors[i] }}
              title={`${r.short} ${r.weight}%`}
            >
              <span className="truncate">{r.short} {r.weight}%</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card title="Nilai akhir per kelompok">
          <div className="flex flex-col gap-3">
            {totals.map(({ g, total }) => (
              <div key={g} className="flex items-center gap-3">
                <span className="w-4 font-display text-h3 font-bold">{g}</span>
                <div className="relative h-4 flex-1 rounded-full bg-nested">
                  <div className="h-full rounded-full bg-eval" style={{ width: `${total}%` }} />
                  {[60, 70, 80, 90].map((m) => (
                    <span key={m} className="absolute -top-1 -bottom-1 w-px bg-outline/60" style={{ left: `${m}%` }} aria-hidden />
                  ))}
                </div>
                <span className="w-36 text-right text-table whitespace-nowrap">
                  <strong className="font-semibold">{fmt(total)}</strong> · {scoreCategory(total)}
                </span>
              </div>
            ))}
            <div className="flex pr-36 pl-7 text-tiny text-muted">
              <div className="relative h-3 flex-1">
                {[60, 70, 80, 90].map((m) => (
                  <span key={m} className="absolute -translate-x-1/2" style={{ left: `${m}%` }}>{m}</span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card title="Tren antarbabak" action={<span className="text-label text-muted">Babak I → Babak II</span>}>
          <svg viewBox="0 0 320 170" className="w-full" role="img" aria-label="Tren nilai per kelompok">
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
                  <line x1="50" y1={y1} x2="230" y2={y2} stroke={weightColors[i]} strokeWidth="2" strokeLinecap="round" />
                  <circle cx="50" cy={y1} r="3" fill={weightColors[i]} />
                  <circle cx="230" cy={y2} r="3" fill={weightColors[i]} />
                  <text x="240" y={y2 + 4} fontSize="11" fill="var(--ink)" fontWeight="600">{g} {b}</text>
                </g>
              );
            })}
          </svg>
        </Card>
      </div>

      <Card title="Matriks skor" action={<span className="rounded-nested bg-ink px-2.5 py-1 text-label text-canvas">(4 / 5) × 20 = 16</span>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr>
                <th className="px-2 py-2 text-left text-label font-medium text-muted">Kelompok</th>
                {rubric.map((r) => (
                  <th key={r.key} className="px-2 py-2 text-center text-label font-medium text-muted">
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
                        <span
                          className={cx(
                            "inline-flex h-9 w-full min-w-12 items-center justify-center gap-1 rounded-nested text-table font-semibold",
                            flag ? "bg-warning-soft text-warning ring-1 ring-warning" : "bg-eval-soft text-eval",
                          )}
                          style={!flag ? { opacity: 0.55 + v * 0.09 } : undefined}
                        >
                          {v}
                          {flag && <AlertTriangle className="size-3.5" strokeWidth={1.75} aria-label="Perlu kalibrasi" />}
                        </span>
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 text-right text-table font-semibold">{fmt(scoreTotal(vals))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pill tone="warning" icon={AlertTriangle} className="self-start">Perlu kalibrasi · Kelompok E, Kecepatan (selisih evaluator 2 poin)</Pill>
      </Card>
    </>
  );
}
