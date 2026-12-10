import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Bar, Card, PageHeader, Pill } from "@/components/ui";
import { impactAspects, impactMatrix } from "@/lib/mock";

export const metadata: Metadata = { title: "Dampak Masyarakat" };

function cellStyle(v: number) {
  // intensitas indigo: 10%–85% campuran warna primer di atas permukaan
  const pct = Math.round(10 + (v / 100) * 75);
  return {
    background: `color-mix(in oklab, var(--primary) ${pct}%, var(--surface))`,
    color: v >= 55 ? "var(--on-primary)" : "var(--ink)",
  };
}

export default function DampakPage() {
  const avg = impactAspects.map((_, i) => {
    const vals = Object.values(impactMatrix).map((r) => r[i]).filter((v): v is number => v !== null);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  });
  const attention = impactAspects
    .map((a, i) => ({ a, v: avg[i] }))
    .sort((x, y) => x.v - y.v)
    .slice(0, 3);

  return (
    <>
      <PageHeader title="Dampak masyarakat" subtitle="Persentase keputusan yang menjawab “Ya” per aspek">
        <button type="button" className="focus-ring rounded-full bg-surface px-3 py-1.5 text-label font-medium shadow-card hover:bg-nested">
          Babak: Semua
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[1fr_340px]">
        <Card>
          <div className="overflow-x-auto">
            <div className="grid min-w-[820px] grid-cols-[90px_repeat(9,minmax(0,1fr))] gap-1.5">
              <span />
              {impactAspects.map((a) => (
                <span key={a} className="px-1 pb-1 text-center text-label leading-tight font-medium text-muted">
                  {a}
                </span>
              ))}
              {Object.entries(impactMatrix).map(([g, row]) => (
                <div key={g} className="contents">
                  <span className="flex items-center text-table font-semibold">Kelompok {g}</span>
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
                      <span key={i} className="flex h-12 items-center justify-center rounded-nested text-table font-semibold" style={cellStyle(v)}>
                        {v}%
                      </span>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-label text-muted">
            0%
            <span className="h-2 w-40 rounded-full" style={{ background: "linear-gradient(90deg, color-mix(in oklab, var(--primary) 10%, var(--surface)), var(--primary))" }} />
            100%
          </div>
        </Card>

        <Card title="Perlu perhatian" action={<Pill tone="warning" icon={AlertTriangle}>{attention.length} aspek</Pill>}>
          <ul className="flex flex-col gap-3">
            {attention.map(({ a, v }) => (
              <li key={a} className="nested flex flex-col gap-2 px-4 py-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-table font-medium">{a}</span>
                  <span className="font-display text-h3 font-bold text-warning">{v}%</span>
                </div>
                <Bar value={v} tone="warning" />
                <div className="flex items-center justify-between text-label">
                  <span className="text-muted">keputusan menjawab</span>
                  <Link href="/keputusan" className="focus-ring rounded-sm font-medium text-primary">
                    Lihat keputusan
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
