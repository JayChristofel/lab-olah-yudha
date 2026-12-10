import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ClockAlert, Compass } from "lucide-react";
import {
  Bar,
  Card,
  IdChip,
  IndexGauge,
  MapLegend,
  Pill,
  ProvinceMap,
  ProvinceStatePill,
  Segmented,
  StatTile,
  cx,
} from "@/components/ui";
import { decisions, exercise, iss, phases, provinceLayers, provinces } from "@/lib/mock";

export const metadata: Metadata = { title: "Ringkasan" };

export default function RingkasanPage() {
  const latest = decisions.slice(0, 3);
  return (
    <>
      {/* Baris 1 — stepper babak */}
      <section className="card flex flex-wrap items-center justify-between gap-3 px-5 py-3">
        <div className="flex flex-wrap items-center gap-1.5 text-label font-medium">
          {phases.map((p) => (
            <span
              key={p.short}
              className={cx(
                "rounded-full px-3 py-1",
                p.state === "done" && "bg-success-soft text-success",
                p.state === "active" && "bg-primary text-on-primary",
                p.state === "todo" && "bg-nested text-muted",
              )}
            >
              {p.long}
              {p.state === "done" && " ✓"}
              {"window" in p && ` ● ${p.window}`}
            </span>
          ))}
        </div>
        <div className="text-table whitespace-nowrap text-muted">
          Sisa babak <strong className="ml-1 font-display text-h3 font-bold text-ink">{exercise.remaining}</strong>
        </div>
      </section>

      {/* Baris 2 — ISS (4) : peta (8) */}
      <section className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        <Card title="Indeks Situasi Skenario" action={<span className="text-label text-muted">{exercise.round.label}</span>} className="xl:col-span-4">
          <div className="flex items-center gap-4">
            <IndexGauge value={iss.value} band={iss.band} size={140} />
            <div className="flex flex-col gap-1 text-label">
              <span className="font-medium text-warning">▲ +{iss.delta} dalam babak ini</span>
              <span className="text-muted">
                Ambang kritis di {iss.criticalAt} (−{iss.criticalAt - iss.value})
              </span>
              <div className="flex flex-wrap gap-x-2 gap-y-0.5 pt-1 text-muted">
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
          action={<Segmented items={provinceLayers} active="Kesehatan" />}
          className="xl:col-span-8"
        >
          <div className="hidden flex-1 items-center sm:flex">
            <ProvinceMap data={provinces} scale={1.25} />
          </div>
          <ul className="grid grid-cols-1 gap-2 sm:hidden">
            {provinces.map((p) => (
              <li key={p.id} className="nested flex items-center justify-between px-3 py-2 text-table">
                {p.name}
                <ProvinceStatePill state={p.state} />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 text-label text-muted">
            <span>Sumber: paket skenario + operator · diperbarui 40 dtk lalu</span>
            <MapLegend />
          </div>
        </Card>
      </section>

      {/* Baris 3 — enam StatTile */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Inject" value="2/4" foot="dirilis · Inj 2 10.45" footTone="primary" fresh="1 mnt" />
        <StatTile label="Keputusan · babak ini" value="14" delta="▲ +5" foot="Sumber: input operator" fresh="40 dtk" />
        <StatTile label="Kelengkapan rata-rata" value="78%" delta="▲ +6" foot="7 unsur + 9 aspek dampak" fresh="40 dtk" />
        <StatTile
          label="Koordinasi"
          value="3 terbuka"
          foot={
            <span className="inline-flex items-center gap-1">
              <ClockAlert className="size-3.5" strokeWidth={1.75} aria-hidden /> 1 terlambat
            </span>
          }
          footTone="warning"
          fresh="1 mnt"
        />
        <StatTile label="Dampak masyarakat" value="6/9" foot="aspek terjawab" fresh="2 mnt" />
        <StatTile label="Produk akhir" value="4/10" foot="siap diekspor" footTone="success" fresh="5 mnt" />
      </section>

      {/* Baris 4 — keputusan terbaru (7) : ringkasan situasi (5) */}
      <section className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        <Card
          title="Keputusan terbaru"
          action={
            <Link href="/keputusan" className="focus-ring rounded-sm text-label font-medium text-primary">
              Lihat semua
            </Link>
          }
          className="xl:col-span-7"
        >
          <ul className="flex flex-col divide-y divide-nested">
            {latest.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-2">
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
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="Ringkasan Situasi"
          action={<span className="text-label text-muted">Diterbitkan operator 10.55</span>}
          className="xl:col-span-5"
        >
          <p className="text-table leading-relaxed">
            Tekanan layanan kesehatan dan distribusi logistik meningkat di Papua dan Papua Tengah (fiktif) setelah
            Inject 2 dirilis. Kelompok D dan F telah menyiapkan posko layanan terpadu serta jalur distribusi
            alternatif. Dukungan logistik obat dari Kelompok F ke D masih terlambat dan perlu dipercepat sebelum
            babak berakhir.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="primary">Inj 2</Pill>
            <IdChip>Kep-F-03</IdChip>
            <Pill tone="warning">Koor F→D</Pill>
          </div>
        </Card>
      </section>
    </>
  );
}
