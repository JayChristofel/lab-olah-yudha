"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, ClockAlert, Compass } from "lucide-react";
import { AnimatedNumber, Tabs } from "@/components/interactive";
import { ProvinceMap3D } from "@/components/map3d";
import { LiveStepper } from "@/components/shell";
import { Bar, Card, IdChip, IndexGauge, MapLegend, Pill, ProvinceStatePill, StatTile } from "@/components/ui";
import { iss, products, provinceLayerData, provinceLayers, provinces, type ProvinceLayer } from "@/lib/mock";
import { ROUND_LABELS, countdown, useStore } from "@/lib/store";

export function RingkasanView() {
  const { s, dispatch } = useStore();
  const viewing = s.viewRound !== null;
  const shown = s.viewRound ?? s.roundIdx;
  const [layer, setLayer] = useState<ProvinceLayer>("Kesehatan");
  const [selected, setSelected] = useState<string | null>(null);
  const data = provinceLayerData[layer];

  const roundNo = ["", "I", "II", "III", "IV", ""][shown];
  const stats = useMemo(() => {
    const inRound = s.decisions.filter((d) => d.round === roundNo);
    const scope = viewing ? inRound : s.decisions;
    const avg = scope.length ? Math.round(scope.reduce((a, d) => a + d.completeness, 0) / scope.length) : 0;
    const open = s.coords.filter((c) => c.status === "Terbuka" || c.status === "Terlambat").length;
    const late = s.coords.filter((c) => c.status === "Terlambat").length;
    const released = Object.values(s.injects).filter((x) => x !== "Terjadwal").length;
    const answered = Array.from({ length: 9 }, (_, i) => s.decisions.some((d) => d.impacts?.[i] === "Ya")).filter(Boolean).length;
    return { inRound: inRound.length, avg, open, late, released, answered };
  }, [s.decisions, s.coords, s.injects, roundNo, viewing]);

  const latest = s.decisions.filter((d) => !viewing || d.round === roundNo).sort((a, b) => b.time.localeCompare(a.time)).slice(0, 3);
  const sel = selected ? provinces.find((p) => p.id === selected) : null;

  return (
    <>
      <section className="card flex flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-5 [&>div:first-child]:max-w-full [&>div:first-child]:min-w-0">
        <LiveStepper />
        {viewing ? (
          <div className="fade-in flex flex-wrap items-center gap-3 text-table text-muted" role="status">
            <span>
              Melihat <strong className="text-ink">{ROUND_LABELS[shown]}</strong> · indeks, peta, dan ringkasan tetap kondisi saat ini
            </span>
            <button type="button" onClick={() => dispatch({ type: "view", idx: null })} className="focus-ring press rounded-full bg-primary px-3 py-1 text-label font-semibold text-on-primary">
              Kembali ke {ROUND_LABELS[s.roundIdx]}
            </button>
          </div>
        ) : (
          <div className="text-table whitespace-nowrap text-muted" aria-live="off">
            Sisa {ROUND_LABELS[s.roundIdx].toLowerCase()}
            <strong className="ml-2 font-display text-h3 font-bold text-ink tabular-nums">{countdown(s.roundEnd - s.clock)}</strong>
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        <Card title="Indeks Situasi Skenario" action={<span className="text-label text-muted">{ROUND_LABELS[s.roundIdx]}</span>} className="xl:col-span-4">
          <div className="flex items-center gap-4">
            <IndexGauge value={iss.value} band={iss.band} size={140} />
            <div className="flex flex-col gap-1 text-label">
              <span className="font-medium text-warning">▲ +{iss.delta} dalam babak ini</span>
              <span className="text-muted">Ambang kritis di {iss.criticalAt} (−{iss.criticalAt - iss.value})</span>
              <div className="flex flex-wrap gap-x-2 gap-y-0.5 pt-1">
                <span className="text-success">0–39 Terkendali</span>
                <span className="text-warning">40–69 Waspada</span>
                <span className="text-danger">70–100 Kritis</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 text-label">
            {iss.components.map((c) => (
              <div key={c.label} className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span>{c.label}</span>
                  <span>
                    {c.value}/{c.max} {c.trend === "up" ? "▲" : "■"}
                  </span>
                </div>
                <Bar value={c.value} max={c.max} tone={c.trend === "up" ? "warning" : "primary"} />
              </div>
            ))}
          </div>
          <p className="text-label text-muted">Nilai skenario fiktif — bukan kondisi nyata</p>
        </Card>

        <Card
          title="Enam provinsi"
          action={<Tabs label="Lapisan peta" items={provinceLayers} value={layer} onChange={(v) => setLayer(v)} />}
          className="xl:col-span-8"
        >
          <ProvinceMap3D data={data} className="h-[300px] sm:h-[340px]" onSelect={setSelected} selected={selected} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-label text-muted">
            {sel ? (
              <span className="fade-in inline-flex items-center gap-2" key={sel.id + layer}>
                <strong className="text-ink">{sel.name}</strong>
                <ProvinceStatePill state={data[sel.id].state} />
                {data[sel.id].indicator}
                <button type="button" onClick={() => setSelected(null)} className="focus-ring rounded-sm text-primary">Lepas</button>
              </span>
            ) : (
              <span>Klik provinsi untuk detail · sumber: paket skenario + operator</span>
            )}
            <MapLegend />
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {viewing ? (
          <StatTile label="Inject babak ini" value={shown >= 1 && shown <= 4 ? `Inj ${shown}` : "—"} foot={shown >= 1 && shown <= 4 ? s.injects[shown] : "tidak ada inject"} footTone="primary" className="card-hover" />
        ) : (
          <StatTile label="Inject" value={<><AnimatedNumber value={stats.released} />/4</>} foot="dirilis · Inj 2 10.45" footTone="primary" fresh="1 mnt" className="card-hover" />
        )}
        <StatTile label={viewing ? `Keputusan · ${ROUND_LABELS[shown]}` : "Keputusan · babak ini"} value={<AnimatedNumber value={stats.inRound} />} delta={viewing ? undefined : "▲ +5"} foot="Sumber: input operator" fresh="langsung" className="card-hover" />
        <StatTile label="Kelengkapan rata-rata" value={<AnimatedNumber value={stats.avg} suffix="%" />} delta={viewing ? undefined : "▲ +6"} foot="7 unsur + 9 aspek dampak" fresh="langsung" className="card-hover" />
        <StatTile
          label="Koordinasi"
          value={<><AnimatedNumber value={stats.open} /> terbuka</>}
          foot={
            <span className="inline-flex items-center gap-1">
              <ClockAlert className="size-3.5" strokeWidth={1.75} aria-hidden /> {stats.late} terlambat
            </span>
          }
          footTone={stats.late ? "warning" : "success"}
          fresh="langsung"
          className="card-hover"
        />
        <StatTile label="Dampak masyarakat" value={<><AnimatedNumber value={stats.answered} />/9</>} foot="aspek terjawab" fresh="2 mnt" className="card-hover" />
        <StatTile label="Produk akhir" value={<><AnimatedNumber value={products.filter((p) => p.status === "Siap").length} />/10</>} foot="siap diekspor" footTone="success" fresh="5 mnt" className="card-hover" />
      </section>

      <section className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        <Card
          title="Keputusan terbaru"
          action={
            <Link href="/keputusan" className="focus-ring rounded-sm text-label font-medium text-primary hover:underline">
              Lihat semua
            </Link>
          }
          className="xl:col-span-7"
        >
          {latest.length === 0 && <p className="py-4 text-center text-table text-muted">Belum ada keputusan pada {ROUND_LABELS[shown]}.</p>}
          <ul className="flex flex-col divide-y divide-nested">
            {latest.map((d) => (
              <li key={d.id}>
                <Link href={`/keputusan?id=${d.id}`} className="focus-ring group -mx-2 flex items-center justify-between gap-3 rounded-button px-2 py-2 transition-colors hover:bg-nested">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="text-label text-muted">{d.time}</span>
                    <IdChip>{d.id}</IdChip>
                    <span className="truncate text-table">{d.what}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {d.needsDirection ? (
                      <Pill tone="warning" icon={Compass}>Perlu arahan</Pill>
                    ) : (
                      <>
                        {d.urgency === "TINGGI" && <Pill tone="danger" icon={ArrowUpRight}>TINGGI</Pill>}
                        <span className="text-label font-medium">{d.completeness}%</span>
                      </>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Ringkasan Situasi" action={<span className="text-label text-muted">Diterbitkan operator {s.summary.at}</span>} className="xl:col-span-5">
          <p key={s.summary.at} className="fade-in text-table leading-relaxed">{s.summary.text}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/skenario?inject=2" className="focus-ring press rounded-full"><Pill tone="primary">Inj 2</Pill></Link>
            <Link href="/keputusan?id=Kep-F-03" className="focus-ring press rounded-sm"><IdChip>Kep-F-03</IdChip></Link>
            <Link href="/koordinasi" className="focus-ring press rounded-full"><Pill tone="warning">Koor F→D</Pill></Link>
          </div>
        </Card>
      </section>
    </>
  );
}
