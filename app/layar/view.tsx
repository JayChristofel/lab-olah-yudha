"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Compass, Expand, Monitor, RotateCw } from "lucide-react";
import { AnimatedNumber } from "@/components/interactive";
import { ProvinceMap3D } from "@/components/map3d";
import { Canvas, LiveStepper, LogoMark } from "@/components/shell";
import { Bar, IdChip, IndexGauge, MapLegend, Pill, cx } from "@/components/ui";
import { iss, provinceLayerData, provinceLayers } from "@/lib/mock";
import { ROUND_LABELS, ROUND_THEMES, hhmm, useStore } from "@/lib/store";

// Mode layar besar: tema gelap, huruf ×1,75, tanpa sidebar & hover. Nilai tetap tertutup.
export function LayarView() {
  const { s } = useStore();
  const [rotate, setRotate] = useState(false);
  const [layerIdx, setLayerIdx] = useState(0);
  const [now, setNow] = useState<string | null>(null);
  const layer = provinceLayers[layerIdx];

  // Jam dinding (hanya di klien) dan rotasi lapisan peta tiap 12 detik
  useEffect(() => {
    const t = () => setNow(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jayapura" }).replace(":", "."));
    t();
    const id = setInterval(t, 10_000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!rotate) return;
    const id = setInterval(() => setLayerIdx((i) => (i + 1) % provinceLayers.length), 12_000);
    return () => clearInterval(id);
  }, [rotate]);

  const roundNo = ["", "I", "II", "III", "IV", ""][s.roundIdx];
  const inRound = s.decisions.filter((d) => d.round === roundNo).length;
  const avg = s.decisions.length ? Math.round(s.decisions.reduce((a, d) => a + d.completeness, 0) / s.decisions.length) : 0;
  const late = s.coords.filter((c) => c.status === "Terlambat");
  const released = Object.values(s.injects).filter((x) => x !== "Terjadwal").length;
  const latest = [...s.decisions].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 3);
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});

  return (
    <Canvas dark>
      <div className="flex min-h-dvh flex-col text-body leading-snug xl:h-dvh xl:min-h-[1080px] xl:overflow-hidden xl:text-[24px]">
        <header className="flex flex-col items-start gap-3 border-b border-nested bg-surface px-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3 sm:px-6 2xl:flex-row 2xl:items-center 2xl:justify-between 2xl:gap-6 2xl:py-4">
          <div className="flex items-center gap-4">
            <LogoMark size={48} />
            <span className="font-display text-h2 font-bold xl:text-[32px] xl:whitespace-nowrap">Laboratorium Olah Yudha</span>
          </div>
          <div className="flex w-full min-w-0 flex-col items-start gap-2 md:flex-row md:items-center md:gap-4 2xl:w-auto">
            <div className="no-scrollbar max-w-full overflow-x-auto [&>div]:max-xl:text-label [&>div>span]:max-xl:px-2.5">
              <LiveStepper big />
            </div>
            <span className="font-display text-h3 font-bold xl:text-[26px] xl:whitespace-nowrap">
              {ROUND_LABELS[s.roundIdx]} · {ROUND_THEMES[s.roundIdx]}
            </span>
          </div>
          <div className="flex items-center gap-6 whitespace-nowrap">
            <span className="text-label text-muted xl:text-[18px]">
              Skenario <strong className="block font-display text-h2 xl:text-[30px] text-ink tabular-nums">{hhmm(s.clock)} WIT</strong>
            </span>
            <span className="text-label text-muted xl:text-[18px]">
              Sekarang <strong className="block font-display text-h2 xl:text-[30px] text-ink tabular-nums">{now ?? "--.--"} WIT</strong>
            </span>
          </div>
        </header>

        <div className="grid flex-1 grid-cols-1 gap-3 p-3 sm:grid-cols-2 xl:grid-cols-12 xl:grid-rows-[1fr_auto_auto] xl:gap-4 xl:p-4">
          <section className="card flex min-w-0 flex-col gap-3 p-4 sm:col-span-2 xl:col-span-4 xl:p-6">
            <h2 className="font-display text-h3 font-bold xl:text-[28px]">Indeks Situasi Skenario</h2>
            <div className="flex flex-wrap items-center gap-4 xl:gap-6">
              <IndexGauge value={iss.value} band={iss.band} size={190} />
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-warning">▲ +{iss.delta} dalam babak ini</span>
                <span className="text-table text-muted xl:text-[20px]">Ambang kritis di {iss.criticalAt}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {iss.components.map((c) => (
                <div key={c.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between">
                    <span className="text-table xl:text-[20px]">{c.label}</span>
                    <span className="text-table font-semibold xl:text-[20px]">{c.value}/{c.max}</span>
                  </div>
                  <Bar value={c.value} max={c.max} tone={c.trend === "up" ? "warning" : "primary"} className="h-3" />
                </div>
              ))}
            </div>
          </section>

          <section className="card flex min-w-0 flex-col gap-2 p-4 sm:col-span-2 xl:col-span-8 xl:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-h3 font-bold xl:text-[28px]">
                Enam provinsi ·{" "}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={layer} className="inline-block" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                    {layer}
                  </motion.span>
                </AnimatePresence>
              </h2>
              <MapLegend className="text-label xl:text-[18px]" />
            </div>
            <ProvinceMap3D data={provinceLayerData[layer]} big className="h-[360px] sm:h-[440px] xl:h-auto xl:min-h-[360px] xl:flex-1" />
          </section>

          {[
            { l: "Inject", v: <><AnimatedNumber value={released} />/4</>, f: `${released} dirilis` },
            { l: "Keputusan · babak ini", v: <AnimatedNumber value={inRound} />, f: "▲ langsung dari operator" },
            { l: "Kelengkapan rata-rata", v: <AnimatedNumber value={avg} suffix="%" />, f: "7 unsur + 9 aspek" },
            { l: "Koordinasi terlambat", v: <AnimatedNumber value={late.length} />, f: late.length ? late.map((c) => `${c.from} → ${c.to} · ${c.late ?? 0} mnt`).join(" · ") : "Semua tepat waktu", warn: late.length > 0 },
          ].map((t) => (
            <section key={t.l} className={cx("card flex min-w-0 flex-col gap-1 px-4 py-3 xl:col-span-3 xl:px-6 xl:py-4 transition-shadow", t.warn && "ring-2 ring-warning")}>
              <span className="text-table text-muted xl:text-[20px]">{t.l}</span>
              <span className="font-display text-display leading-none xl:text-[52px] font-bold tabular-nums">{t.v}</span>
              <span className={cx("text-table xl:text-[20px]", t.warn ? "text-warning" : "text-success")}>{t.f}</span>
            </section>
          ))}

          <section className="card flex min-w-0 flex-col gap-1 px-4 py-3 sm:col-span-2 xl:col-span-7 xl:px-6 xl:py-4">
            <h2 className="font-display text-h3 font-bold xl:text-[28px]">Keputusan terbaru</h2>
            <ul className="flex flex-col divide-y divide-nested">
              {latest.map((d) => (
                <motion.li layout key={d.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 xl:flex-nowrap xl:gap-4">
                  <span className="text-muted">{d.time}</span>
                  <span className="xl:text-[20px]"><IdChip>{d.id}</IdChip></span>
                  <span className="order-last w-full xl:order-none xl:w-auto xl:flex-1 xl:truncate">{d.what}</span>
                  {d.needsDirection ? (
                    <Pill tone="warning" icon={Compass} className="ml-auto xl:ml-0 xl:px-4 xl:py-1 xl:text-[18px]">Perlu arahan</Pill>
                  ) : (
                    <span className="ml-auto font-semibold xl:ml-0">{d.completeness}%</span>
                  )}
                </motion.li>
              ))}
            </ul>
          </section>

          <section className="card flex min-w-0 flex-col gap-2 px-4 py-3 sm:col-span-2 xl:col-span-5 xl:px-6 xl:py-4">
            <h2 className="font-display text-h3 font-bold xl:text-[28px]">Ringkasan Situasi</h2>
            <p key={s.summary.at} className="fade-in text-muted xl:line-clamp-4">{s.summary.text}</p>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] text-label text-muted xl:px-4 xl:text-[18px]">
          <Link href="/ringkasan" className="glass focus-ring press inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-1.5">
            <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden /> Kembali ke dashboard
          </Link>
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5">
            <Monitor className="size-5" strokeWidth={1.75} aria-hidden /> Layar: Proyektor utama
          </span>
          <span className="flex flex-wrap items-center gap-2 xl:gap-3">
            <button type="button" onClick={() => setRotate((v) => !v)} aria-pressed={rotate} className={cx("glass focus-ring press inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-1.5", rotate && "text-primary")}>
              <RotateCw className={cx("size-5", rotate && "animate-spin [animation-duration:3s]")} strokeWidth={1.75} aria-hidden /> Rotasi lapisan: {rotate ? "hidup" : "mati"}
            </button>
            <button type="button" onClick={fullscreen} className="glass focus-ring press inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-1.5">
              <Expand className="size-5" strokeWidth={1.75} aria-hidden /> Layar penuh
            </button>
          </span>
        </footer>
      </div>
    </Canvas>
  );
}
