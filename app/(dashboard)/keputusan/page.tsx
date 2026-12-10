import type { Metadata } from "next";
import { ArrowUpRight, Compass, Search, UserX, X } from "lucide-react";
import { Card, GroupChip, IdChip, PageHeader, Pill, Ring, Td, Th, cx } from "@/components/ui";
import { decisions, impactAspects } from "@/lib/mock";

export const metadata: Metadata = { title: "Keputusan" };

const perGroup = ["A", "B", "C", "D", "E", "F"].map((g) => ({ g, n: decisions.filter((d) => d.group === g).length + (g === "D" ? 5 : g === "C" ? 3 : 2) }));
const maxN = Math.max(...perGroup.map((x) => x.n));

const domains = [
  { label: "Tidak relevan", pct: 70, cls: "bg-outline/50" },
  { label: "Penegakan hukum", pct: 18, cls: "bg-info" },
  { label: "OMSP perbantuan", pct: 9, cls: "bg-warning" },
  { label: "Keputusan politik negara", pct: 3, cls: "bg-danger" },
];

const filters = ["Babak: Semua", "Kelompok: Semua", "Urgensi", "Ranah kewenangan", "Perlu arahan", "Belum ada PJ"];

const impactAnswers = ["Ya", "Ya", "Belum", "Tidak", "Ya", "Ya", "Ya", "Belum", "Ya"];

export default function KeputusanPage() {
  return (
    <>
      <PageHeader title="Keputusan">
        {filters.map((f) => (
          <button key={f} type="button" className="focus-ring rounded-full bg-surface px-3 py-1.5 text-label font-medium text-ink shadow-card hover:bg-nested">
            {f}
          </button>
        ))}
        <label className="relative">
          <span className="sr-only">Cari keputusan</span>
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" strokeWidth={1.75} aria-hidden />
          <input
            type="search"
            placeholder="Cari ID, apa, atau PJ…"
            className="h-9 w-56 rounded-input border border-outline bg-surface pr-3 pl-9 text-table placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </label>
      </PageHeader>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card title="Jumlah per kelompok">
          <div className="flex flex-col gap-1.5">
            {perGroup.map(({ g, n }) => (
              <div key={g} className="flex items-center gap-2 text-label">
                <span className="w-3 font-semibold">{g}</span>
                <div className="h-3 flex-1 rounded-full bg-nested">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(n / maxN) * 100}%` }} />
                </div>
                <span className="w-5 text-right font-medium">{n}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Kelengkapan rata-rata">
          <div className="flex flex-1 items-center gap-4">
            <Ring value={78} size={92} stroke={10} label={false} />
            <div>
              <p className="font-display text-display font-bold">78%</p>
              <p className="text-label text-muted">7 unsur × 70% + 9 aspek dampak × 30%</p>
            </div>
          </div>
        </Card>
        <Card title="Ranah kewenangan">
          <div className="flex h-4 overflow-hidden rounded-full">
            {domains.map((d) => <div key={d.label} className={d.cls} style={{ width: `${d.pct}%` }} />)}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-label">
            {domains.map((d) => (
              <li key={d.label} className="flex items-center gap-1.5">
                <span className={cx("size-2.5 rounded-[3px]", d.cls)} />
                <span className="text-muted">{d.label}</span>
                <span className="ml-auto font-medium">{d.pct}%</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <div className="grid grid-cols-1 items-start gap-3 2xl:grid-cols-[1fr_400px]">
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse">
              <thead className="border-b border-nested">
                <tr>
                  <Th>ID</Th>
                  <Th>Kelompok</Th>
                  <Th>Babak</Th>
                  <Th>Apa</Th>
                  <Th>Penanggung jawab</Th>
                  <Th>Kapan</Th>
                  <Th>Urgensi</Th>
                  <Th>Kelengkapan</Th>
                  <Th>Ranah</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nested">
                {decisions.map((d) => (
                  <tr key={d.id} className={cx("hover:bg-nested/50", d.id === "Kep-C-04" && "bg-primary-soft/40")}>
                    <Td><IdChip>{d.id}</IdChip></Td>
                    <Td><GroupChip id={d.group} /></Td>
                    <Td className="whitespace-nowrap text-muted">Babak {d.round}</Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        {d.what}
                        {d.needsDirection && <Pill tone="warning" icon={Compass}>Perlu arahan</Pill>}
                      </div>
                    </Td>
                    <Td>{d.pic ?? <Pill tone="warning" icon={UserX}>Belum ada PJ</Pill>}</Td>
                    <Td className="whitespace-nowrap text-muted">{d.when} WIT</Td>
                    <Td>
                      <Pill tone={d.urgency === "TINGGI" ? "danger" : d.urgency === "SEDANG" ? "info" : "neutral"} icon={d.urgency === "TINGGI" ? ArrowUpRight : undefined}>
                        {d.urgency}
                      </Pill>
                    </Td>
                    <Td><Ring value={d.completeness} size={22} stroke={3} /></Td>
                    <Td className="text-muted">{d.domain}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Laci detail keputusan */}
        <aside className="card flex flex-col gap-4 p-5 shadow-deep 2xl:sticky 2xl:top-[88px]">
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <IdChip>Kep-C-04</IdChip>
                <GroupChip id="C" />
                <span className="text-label text-muted">Babak II · 10.38 WIT</span>
              </div>
              <h2 className="font-display text-h2 font-bold">Juru bicara tunggal untuk informasi publik</h2>
            </div>
            <button type="button" className="focus-ring rounded-button p-2 text-muted hover:bg-nested" aria-label="Tutup">
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </header>
          <dl className="grid grid-cols-1 gap-2">
            {[
              ["Apa", "Menetapkan satu juru bicara untuk seluruh informasi publik terkait situasi."],
              ["Mengapa", "Kabar yang belum terverifikasi memicu ketegangan di titik distribusi."],
              ["Siapa", "Kominfo (sim) · pendukung: Humas Polda (sim), Dinkes (sim)"],
              ["Kapan", "Berlaku 14.00 WIT"],
              ["Ukuran", "Satu rilis resmi per 2 jam, tanpa pernyataan yang bertentangan."],
            ].map(([k, v]) => (
              <div key={k} className="nested px-3 py-2">
                <dt className="text-label text-muted">{k}</dt>
                <dd className="text-table">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-2 gap-2 text-table">
            <div><p className="text-label text-muted">Dasar hukum</p><p>Tidak relevan</p></div>
            <div><p className="text-label text-muted">Risiko & mitigasi</p><p>Keterlambatan rilis · siapkan templat</p></div>
          </div>
          <section className="flex flex-col gap-1.5">
            <h3 className="text-label font-semibold">Dampak masyarakat</h3>
            <div className="flex flex-wrap gap-1.5">
              {impactAspects.map((a, i) => (
                <Pill key={a} tone={impactAnswers[i] === "Ya" ? "success" : impactAnswers[i] === "Tidak" ? "neutral" : "warning"}>
                  {a} · {impactAnswers[i]}
                </Pill>
              ))}
            </div>
          </section>
          <section className="flex flex-col gap-1.5">
            <h3 className="text-label font-semibold">Riwayat</h3>
            <div className="nested px-3 py-2 text-table">
              <p>Koreksi PJ: “Kominfo Kab.” → “Kominfo (sim)”</p>
              <p className="text-label text-muted">Alasan: Salah ketik PJ · Operator 2 · 11.03</p>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
