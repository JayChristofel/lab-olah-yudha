import type { Metadata } from "next";
import { Compass, Monitor, RotateCw } from "lucide-react";
import { Canvas, LogoMark } from "@/components/shell";
import { Bar, IdChip, IndexGauge, MapLegend, Pill, ProvinceMap, cx } from "@/components/ui";
import { decisions, exercise, iss, phases, provinces } from "@/lib/mock";

export const metadata: Metadata = { title: "Layar penuh" };

// Mode layar besar: tema gelap, huruf ×1,75, tanpa sidebar & hover. Nilai tetap tertutup.
export default function LayarPage() {
  return (
    <Canvas dark>
      <div className="flex h-screen min-h-[1080px] flex-col gap-4 overflow-hidden p-4 text-[24px] leading-snug">
        <header className="glass flex items-center justify-between gap-6 rounded-shell px-6 py-4">
          <div className="flex items-center gap-4">
            <LogoMark size={48} />
            <span className="font-display text-[32px] font-bold whitespace-nowrap">Laboratorium Olah Yudha</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 rounded-full bg-nested p-1.5 text-[18px] font-medium">
              {phases.map((p) => (
                <span
                  key={p.short}
                  className={cx(
                    "rounded-full px-4 py-1",
                    p.state === "done" && "text-success",
                    p.state === "active" && "bg-primary text-on-primary",
                    p.state === "todo" && "text-muted",
                  )}
                >
                  {p.short}
                </span>
              ))}
            </div>
            <span className="font-display text-[26px] font-bold whitespace-nowrap">
              {exercise.round.label} · {exercise.round.theme}
            </span>
          </div>
          <div className="flex items-center gap-6 whitespace-nowrap">
            <span className="text-[18px] text-muted">
              Skenario <strong className="block font-display text-[30px] text-ink">{exercise.scenarioTime} WIT</strong>
            </span>
            <span className="text-[18px] text-muted">
              Sekarang <strong className="block font-display text-[30px] text-ink">{exercise.realTime} WIT</strong>
            </span>
          </div>
        </header>

        <div className="grid flex-1 grid-cols-12 grid-rows-[1fr_auto_auto] gap-4">
          <section className="card col-span-4 flex flex-col gap-3 p-6">
            <h2 className="font-display text-[28px] font-bold">Indeks Situasi Skenario</h2>
            <div className="flex items-center gap-6">
              <IndexGauge value={iss.value} band={iss.band} size={190} />
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-warning">▲ +{iss.delta} dalam babak ini</span>
                <span className="text-[20px] text-muted">Ambang kritis di {iss.criticalAt}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {iss.components.map((c) => (
                <div key={c.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between">
                    <span className="text-[20px]">{c.label}</span>
                    <span className="text-[20px] font-semibold">{c.value}/{c.max}</span>
                  </div>
                  <Bar value={c.value} max={c.max} tone={c.trend === "up" ? "warning" : "primary"} className="h-3" />
                </div>
              ))}
            </div>
          </section>

          <section className="card col-span-8 flex flex-col gap-2 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[28px] font-bold">Enam provinsi · Kesehatan</h2>
              <MapLegend className="text-[18px]" />
            </div>
            <div className="flex flex-1 items-center">
              <ProvinceMap data={provinces} scale={1.4} />
            </div>
          </section>

          {[
            { l: "Inject", v: "2/4", f: "Inj 2 dirilis 10.45" },
            { l: "Keputusan · babak ini", v: "14", f: "▲ +5" },
            { l: "Kelengkapan rata-rata", v: "78%", f: "▲ +6" },
            { l: "Koordinasi terlambat", v: "1", f: "F → D · 7 mnt", warn: true },
          ].map((t) => (
            <section key={t.l} className={cx("card col-span-3 flex flex-col gap-1 px-6 py-4", t.warn && "ring-2 ring-warning")}>
              <span className="text-[20px] text-muted">{t.l}</span>
              <span className="font-display text-[52px] leading-none font-bold">{t.v}</span>
              <span className={cx("text-[20px]", t.warn ? "text-warning" : "text-success")}>{t.f}</span>
            </section>
          ))}

          <section className="card col-span-7 flex flex-col gap-1 px-6 py-4">
            <h2 className="font-display text-[28px] font-bold">Keputusan terbaru</h2>
            <ul className="flex flex-col divide-y divide-nested">
              {decisions.slice(0, 3).map((d) => (
                <li key={d.id} className="flex items-center gap-4 py-2">
                  <span className="text-muted">{d.time}</span>
                  <span className="text-[20px]"><IdChip>{d.id}</IdChip></span>
                  <span className="flex-1 truncate">{d.what}</span>
                  {d.needsDirection ? (
                    <Pill tone="warning" icon={Compass} className="px-4 py-1 text-[18px]">Perlu arahan</Pill>
                  ) : (
                    <span className="font-semibold">{d.completeness}%</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="card col-span-5 flex flex-col gap-2 px-6 py-4">
            <h2 className="font-display text-[28px] font-bold">Ringkasan Situasi</h2>
            <p className="text-muted">
              Tekanan layanan kesehatan meningkat di Papua dan Papua Tengah (fiktif). Posko layanan terpadu dan jalur
              distribusi alternatif sudah disiapkan. Dukungan obat F → D masih terlambat.
            </p>
          </section>
        </div>

        <footer className="flex items-center justify-between text-[18px] text-muted">
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5">
            <Monitor className="size-5" strokeWidth={1.75} aria-hidden /> Layar: Proyektor utama
          </span>
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5">
            <RotateCw className="size-5" strokeWidth={1.75} aria-hidden /> Rotasi: mati
          </span>
        </footer>
      </div>
    </Canvas>
  );
}
