import type { Metadata } from "next";
import { CheckCircle2, Clock, Send, X } from "lucide-react";
import { Card, GroupChip, PageHeader, Pill, Td, Th, cx } from "@/components/ui";
import { dimensions, injects } from "@/lib/mock";

export const metadata: Metadata = { title: "Skenario & Inject" };

// Linimasa 08.45–16.00 = 435 menit
const toPct = (hhmm: string) => {
  const [h, m] = hhmm.split(".").map(Number);
  return ((h * 60 + m - (8 * 60 + 45)) / 435) * 100;
};

const rounds = [
  { label: "Babak I", theme: "Situasi awal dan konsolidasi", from: "09.15", to: "10.15", state: "done" },
  { label: "Babak II", theme: "Tekanan lintas sektor", from: "10.30", to: "12.00", state: "active" },
  { label: "Babak III", theme: "Dampak nasional dan eksternal", from: "13.00", to: "14.30", state: "todo" },
  { label: "Babak IV", theme: "Keputusan terpadu dan pemulihan", from: "14.45", to: "16.00", state: "todo" },
];

const statusPill = (s: string) =>
  s === "Dibahas" ? (
    <Pill tone="success" icon={CheckCircle2}>Dibahas</Pill>
  ) : s === "Dirilis" ? (
    <Pill tone="primary" icon={Send}>Dirilis</Pill>
  ) : (
    <Pill tone="neutral" icon={Clock}>Terjadwal</Pill>
  );

export default function SkenarioPage() {
  const inj2 = injects[1];
  return (
    <>
      <PageHeader title="Skenario & Inject" subtitle="Paket skenario psoiw-papua-default v1.0.0 · seluruh isi fiktif" />

      <div className="grid grid-cols-1 items-start gap-3 2xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-3">
          <Card title="Linimasa babak" action={<span className="text-label text-muted">08.45–16.00 WIT</span>}>
            <div className="relative pt-8 pb-14">
              {/* segmen babak */}
              <div className="relative h-12 rounded-full bg-nested">
                {rounds.map((r) => (
                  <div
                    key={r.label}
                    className={cx(
                      "absolute top-1 bottom-1 flex flex-col justify-center overflow-hidden rounded-full px-3",
                      r.state === "done" && "bg-success-soft text-success",
                      r.state === "active" && "bg-primary text-on-primary",
                      r.state === "todo" && "bg-surface text-muted",
                    )}
                    style={{ left: `${toPct(r.from)}%`, width: `${toPct(r.to) - toPct(r.from)}%` }}
                  >
                    <span className="truncate text-label font-semibold">{r.label}</span>
                    <span className="truncate text-tiny opacity-90">{r.theme}</span>
                  </div>
                ))}
              </div>
              {/* garis sekarang */}
              <div className="absolute top-0 bottom-8 flex flex-col items-center" style={{ left: `${toPct("10.51")}%` }}>
                <span className="rounded-full bg-ink px-2 py-0.5 text-tiny font-semibold whitespace-nowrap text-canvas">
                  Sekarang 10.51
                </span>
                <span className="w-0.5 flex-1 bg-ink" />
              </div>
              {/* penanda inject */}
              {injects.map((i) => (
                <div
                  key={i.no}
                  className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center gap-1"
                  style={{ left: `${toPct(i.at)}%` }}
                >
                  <span
                    className={cx(
                      "size-3 rounded-full border-2",
                      i.status === "Dibahas" && "border-success bg-success",
                      i.status === "Dirilis" && "border-primary bg-primary",
                      i.status === "Terjadwal" && "border-outline bg-surface",
                    )}
                  />
                  <span className="text-tiny whitespace-nowrap text-ink">
                    Inj {i.no} · {i.at}
                  </span>
                  <span className="text-tiny text-muted">{i.status}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Matriks inject dan sasaran pengujian">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse">
                <thead className="border-b border-nested">
                  <tr>
                    <Th>Inject</Th>
                    <Th>Isu utama</Th>
                    <Th>Sasaran yang diuji</Th>
                    <Th>Kelompok responden</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Keputusan tercatat</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nested">
                  {injects.map((i) => (
                    <tr key={i.no} className={cx(i.no === 2 && "bg-primary-soft/40")}>
                      <Td className="font-semibold">{i.no}</Td>
                      <Td>{i.issue}</Td>
                      <Td className="text-muted">{i.objective}</Td>
                      <Td>
                        <div className="flex gap-1">{i.responders.map((g) => <GroupChip key={g} id={g} />)}</div>
                      </Td>
                      <Td>{statusPill(i.status)}</Td>
                      <Td className="text-right font-medium">{i.decisions ?? "—"}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Peta dimensi skenario" action={<span className="text-label text-muted">Dimensi yang disentuh tiap inject</span>}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse">
                <thead>
                  <tr>
                    <Th>Dimensi</Th>
                    {injects.map((i) => <Th key={i.no} className="text-center">Inj {i.no}</Th>)}
                  </tr>
                </thead>
                <tbody>
                  {dimensions.map((d) => (
                    <tr key={d}>
                      <Td className="py-2">{d}</Td>
                      {injects.map((i) => {
                        const on = (i.dims as readonly string[]).includes(d);
                        return (
                          <Td key={i.no} className="py-2 text-center">
                            <span
                              className={cx("inline-block size-4 rounded-full", on ? "bg-primary" : "bg-nested")}
                              aria-label={on ? "disentuh" : "tidak disentuh"}
                            />
                          </Td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Laci detail inject */}
        <aside className="card flex flex-col gap-4 p-5 shadow-deep 2xl:sticky 2xl:top-[88px]">
          <header className="flex items-start justify-between gap-3">
            <div>
              <p className="text-label text-muted">Inject 2 · {inj2.at} WIT</p>
              <h2 className="font-display text-h2 font-bold">{inj2.title}</h2>
            </div>
            <button type="button" className="focus-ring rounded-button p-2 text-muted hover:bg-nested" aria-label="Tutup">
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </header>
          <section className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <h3 className="text-label font-semibold">Informasi situasi</h3>
              <Pill tone="warning">Fiktif</Pill>
            </div>
            <p className="text-table leading-relaxed text-muted">
              Antrean di fasilitas kesehatan Kab. X meningkat dan stok obat menipis. Muncul ketegangan antarwarga di
              titik distribusi, dan beredar kabar yang belum terverifikasi tentang penghentian layanan.
            </p>
          </section>
          <section className="flex flex-col gap-1.5">
            <h3 className="text-label font-semibold">Permintaan bantuan</h3>
            <ul className="list-disc space-y-0.5 pl-5 text-table text-muted">
              <li>Tambahan tenaga kesehatan bergerak</li>
              <li>Pengamanan jalur distribusi obat</li>
              <li>Ruang dialog dengan tokoh adat</li>
              <li>Informasi publik yang terverifikasi</li>
              <li>Pendataan kelompok rentan</li>
              <li>Dukungan logistik bahan pokok</li>
            </ul>
          </section>
          <section className="flex flex-col gap-1.5">
            <h3 className="text-label font-semibold">Kelompok responden</h3>
            <div className="flex gap-1">{inj2.responders.map((g) => <GroupChip key={g} id={g} />)}</div>
          </section>
          <section className="flex flex-col gap-1.5">
            <h3 className="text-label font-semibold">Pertanyaan pengendali</h3>
            <ol className="list-decimal space-y-0.5 pl-5 text-table text-muted">
              <li>Siapa yang memimpin respons layanan?</li>
              <li>Apa dasar kewenangan pengamanan jalur?</li>
              <li>Bagaimana kelompok rentan dilindungi?</li>
              <li>Siapa juru bicara tunggal?</li>
              <li>Kapan situasi dinilai pulih?</li>
            </ol>
          </section>
          <section className="flex flex-col gap-1.5">
            <h3 className="text-label font-semibold">Output wajib</h3>
            <p className="text-table text-muted">Keputusan lima unsur, matriks koordinasi, dan penilaian dampak masyarakat.</p>
          </section>
          <section className="nested flex items-center justify-between px-3 py-2.5">
            <span className="text-table font-medium">Keputusan terkait</span>
            <Pill tone="primary">5</Pill>
          </section>
        </aside>
      </div>
    </>
  );
}
