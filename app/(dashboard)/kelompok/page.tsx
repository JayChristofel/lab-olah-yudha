import type { Metadata } from "next";
import { Check, CheckCircle2, CircleDashed, Lock } from "lucide-react";
import { Card, PageHeader, Pill, Ring } from "@/components/ui";
import { groups, provinceLiaisons } from "@/lib/mock";

export const metadata: Metadata = { title: "Kelompok & Sektor" };

export default function KelompokPage() {
  const sectorGroup = new Map<number, string>();
  groups.forEach((g) => g.sectors.forEach((s) => sectorGroup.set(s, g.id)));

  return (
    <>
      <PageHeader title="Kelompok & Sektor" subtitle="7 kelompok · 28 sektor · enam provinsi" />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((g) => (
          <article key={g.id} className="card flex flex-col gap-3 p-5">
            <header className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-button bg-primary-soft font-display text-h3 font-bold text-on-primary-soft">
                {g.id}
              </span>
              <h2 className="font-display text-h3 leading-tight font-bold">{g.name}</h2>
            </header>
            {g.sectors.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {g.sectors.map((s) => (
                  <span key={s} className="rounded-sm bg-nested px-1.5 py-0.5 text-tiny font-medium">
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
                    <p className="font-display text-h3 font-bold">{g.decisions}</p>
                  </div>
                  <div className="nested px-2.5 py-2">
                    <p className="text-muted">Kelengkapan</p>
                    <Ring value={g.completeness} size={22} stroke={3} />
                  </div>
                  <div className="nested px-2.5 py-2">
                    <p className="text-muted">Koor. terbuka</p>
                    <p className="font-display text-h3 font-bold">{g.openCoord}</p>
                  </div>
                </div>
                <p className="inline-flex items-center gap-1.5 text-label text-muted">
                  <Lock className="size-3.5" strokeWidth={1.75} aria-hidden /> Nilai belum dibuka
                </p>
              </>
            ) : (
              <p className="text-label text-muted">Mengendalikan alur latihan dan mencatat penilaian.</p>
            )}
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_380px]">
        <Card title="28 sektor terwakili" action={<Pill tone="success" icon={CheckCircle2}>28/28 terwakili</Pill>}>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => (
              <div key={n} className="nested flex items-center justify-between px-2.5 py-2">
                <div>
                  <p className="font-display text-h3 leading-none font-bold">{n}</p>
                  <p className="mt-0.5 text-tiny text-muted">Kel. {sectorGroup.get(n)}</p>
                </div>
                <Check className="size-4 text-success" strokeWidth={2} aria-label="terwakili" />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Perwakilan provinsi">
          <ul className="flex flex-col divide-y divide-nested">
            {provinceLiaisons.map((p) => (
              <li key={p.name} className="flex items-center justify-between py-2.5 text-table">
                {p.name}
                {p.present ? (
                  <Pill tone="success" icon={CheckCircle2}>Penghubung hadir</Pill>
                ) : (
                  <Pill tone="warning" icon={CircleDashed}>Belum hadir</Pill>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
