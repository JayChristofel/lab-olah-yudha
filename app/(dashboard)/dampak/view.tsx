"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { AnimatedNumber, Tabs } from "@/components/interactive";
import { Bar, Card, PageHeader, Pill, cx } from "@/components/ui";
import { impactAspects, impactMatrix } from "@/lib/mock";
import { useStore } from "@/lib/store";

const ROUNDS = ["Semua", "Babak I", "Babak II"] as const;

function cellStyle(v: number) {
  // intensitas indigo: 10%–85% campuran warna primer di atas permukaan
  const pct = Math.round(10 + (v / 100) * 75);
  return {
    background: `color-mix(in oklab, var(--primary) ${pct}%, var(--surface))`,
    color: v >= 55 ? "var(--on-primary)" : "var(--ink)",
  };
}

export function DampakView() {
  const { s } = useStore();
  const [round, setRound] = useState<(typeof ROUNDS)[number]>("Semua");
  const [hover, setHover] = useState<{ g: string; i: number } | null>(null);

  // Babak II dihitung langsung dari jawaban dampak pada keputusan di store; babak lain dari paket skenario
  const matrix = useMemo(() => {
    if (round === "Semua") return impactMatrix;
    const out: Record<string, (number | null)[]> = {};
    for (const [g, row] of Object.entries(impactMatrix)) {
      if (round === "Babak I") {
        out[g] = row.map((v, i) => (v === null ? null : Math.max(5, Math.round(v * 0.78 - (i % 3) * 4))));
        continue;
      }
      const ds = s.decisions.filter((d) => d.group === g && d.round === "II" && d.impacts);
      out[g] = ds.length
        ? impactAspects.map((_, i) => {
            const answered = ds.filter((d) => d.impacts![i] !== "Belum");
            return answered.length ? Math.round((answered.filter((d) => d.impacts![i] === "Ya").length / ds.length) * 100) : null;
          })
        : row;
    }
    return out;
  }, [round, s.decisions]);

  const avg = impactAspects.map((_, i) => {
    const vals = Object.values(matrix).map((r) => r[i]).filter((v): v is number => v !== null);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  });
  const attention = impactAspects
    .map((a, i) => ({ a, v: avg[i] }))
    .sort((x, y) => x.v - y.v)
    .slice(0, 3);

  return (
    <>
      <PageHeader title="Dampak masyarakat" subtitle="Persentase keputusan yang menjawab “Ya” per aspek">
        <Tabs label="Babak" items={ROUNDS} value={round} onChange={setRound} />
      </PageHeader>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[1fr_340px]">
        <Card>
          <div className="overflow-x-auto">
            <div className="grid min-w-[760px] grid-cols-[84px_repeat(9,minmax(0,1fr))] gap-1.5 sm:min-w-[820px]">
              <span className="sticky left-0 z-10 bg-surface" />
              {impactAspects.map((a, i) => (
                <span key={a} className={cx("px-1 pb-1 text-center text-label leading-tight font-medium transition-colors", hover?.i === i ? "text-primary" : "text-muted")}>
                  {a}
                </span>
              ))}
              {Object.entries(matrix).map(([g, row]) => (
                <div key={g} className="contents">
                  <span className={cx("sticky left-0 z-10 flex items-center bg-surface text-table font-semibold transition-colors", hover?.g === g && "text-primary")}>Kelompok {g}</span>
                  {row.map((v, i) =>
                    v === null ? (
                      <span
                        key={i}
                        className="flex h-12 items-center justify-center rounded-nested border border-dashed border-outline text-tiny text-muted"
                        style={{ backgroundImage: "radial-gradient(var(--outline) 1px, transparent 1px)", backgroundSize: "8px 8px", backgroundColor: "var(--nested)" }}
                      >
                        <span className="rounded-sm bg-surface px-1">Belum dinilai</span>
                      </span>
                    ) : (
                      <span key={i} style={cellStyle(v)} className="rounded-nested transition-[background-color,color] duration-500">
                        <Link
                          href={`/keputusan?group=${g}`}
                          onMouseEnter={() => setHover({ g, i })}
                          onMouseLeave={() => setHover(null)}
                          title={`Kelompok ${g} · ${impactAspects[i]}: ${v}% — lihat keputusan`}
                          className={cx("focus-ring flex h-12 items-center justify-center rounded-nested text-table font-semibold transition-transform duration-150 hover:scale-[1.06] hover:shadow-card", hover && (hover.g === g || hover.i === i) ? "" : hover ? "opacity-70" : "")}
                        >
                          <AnimatedNumber value={v} suffix="%" />
                        </Link>
                      </span>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
          <p className="text-label text-muted md:hidden">Geser tabel ke samping untuk melihat semua aspek.</p>
          <div className="flex items-center gap-2 text-label text-muted">
            0%
            <span className="h-2 w-40 rounded-full" style={{ background: "linear-gradient(90deg, color-mix(in oklab, var(--primary) 10%, var(--surface)), var(--primary))" }} />
            100%
          </div>
        </Card>

        <Card title="Perlu perhatian" action={<Pill tone="warning" icon={AlertTriangle}>{attention.length} aspek</Pill>}>
          <ul className="flex flex-col gap-3">
            {attention.map(({ a, v }) => (
              <motion.li layout key={a} className="nested flex flex-col gap-2 px-4 py-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-table font-medium">{a}</span>
                  <span className="font-display text-h3 font-bold text-warning"><AnimatedNumber value={v} suffix="%" /></span>
                </div>
                <Bar value={v} tone="warning" />
                <div className="flex items-center justify-between text-label">
                  <span className="text-muted">keputusan menjawab</span>
                  <Link href="/keputusan" className="focus-ring rounded-sm font-medium text-primary">
                    Lihat keputusan
                  </Link>
                </div>
              </motion.li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
