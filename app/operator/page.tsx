import type { Metadata } from "next";
import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  ClipboardPlus,
  FileText,
  Flag,
  Gauge,
  OctagonAlert,
  Pause,
  Send,
  SkipForward,
  Timer,
  X,
} from "lucide-react";
import { Canvas, TopBar } from "@/components/shell";
import { Button, Card, IdChip, Pill, Ring, cx } from "@/components/ui";
import { impactAspects } from "@/lib/mock";

export const metadata: Metadata = { title: "Panel operator" };

const quick = [
  { label: "Keputusan", key: "D", icon: ClipboardPlus },
  { label: "Koordinasi", key: "K", icon: ArrowLeftRight },
  { label: "Indikator", key: "I", icon: Gauge },
  { label: "Perlu perhatian", key: "P", icon: Flag },
  { label: "Ringkasan", key: "R", icon: FileText },
];

const field = "min-h-11 w-full rounded-input border border-outline bg-surface px-3.5 text-table focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none";

export default function OperatorPage() {
  return (
    <Canvas>
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-3 p-3">
        <TopBar
          role="Operator"
          initials="OP"
          switcher={{ items: [{ label: "Dashboard", href: "/ringkasan" }, { label: "Input", href: "/operator" }], active: "Input" }}
        />
        <div className="grid flex-1 grid-cols-1 items-start gap-3 lg:grid-cols-[1fr_520px]">
          <main className="flex flex-col gap-3">
            <Card title="Kendali babak" action={<Pill tone="primary" icon={Timer}>Babak II · berjalan</Pill>}>
              <div className="flex flex-wrap items-center gap-2">
                <Button icon={Pause}>Jeda waktu</Button>
                <Button icon={Clock}>Setel waktu</Button>
                <Button variant="primary" icon={SkipForward}>Babak berikutnya</Button>
                <span className="mx-2 h-8 w-px bg-nested" aria-hidden />
                <Button variant="danger" icon={OctagonAlert} title="Tahan 1,5 detik">Hentikan latihan</Button>
              </div>
            </Card>

            <Card title="Inject">
              <ul className="flex flex-col gap-2">
                <li className="nested flex items-center gap-3 px-4 py-2.5">
                  <span className="w-28 text-table font-semibold">Inj 1 · 09.00</span>
                  <Pill tone="success" icon={CheckCircle2}>Dibahas</Pill>
                </li>
                <li className="nested flex items-center gap-3 px-4 py-2.5">
                  <span className="w-28 text-table font-semibold">Inj 2 · 10.45</span>
                  <Pill tone="primary" icon={Send}>Dirilis</Pill>
                  <Button size="sm" className="ml-auto bg-surface shadow-card">Tandai dibahas</Button>
                </li>
                <li className="nested flex items-center gap-3 px-4 py-2.5">
                  <span className="w-28 text-table font-semibold">Inj 3 · 13.15</span>
                  <Pill icon={Clock}>Terjadwal</Pill>
                  <Button size="sm" variant="primary" className="ml-auto">Tandai dirilis</Button>
                </li>
              </ul>
            </Card>

            <Card title="Aksi cepat">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 2xl:grid-cols-5">
                {quick.map((q, i) => (
                  <button
                    key={q.key}
                    type="button"
                    className={cx(
                      "focus-ring flex min-h-14 items-center justify-between gap-2 rounded-full px-4 text-table font-semibold whitespace-nowrap",
                      i === 0 ? "bg-primary text-on-primary" : "bg-nested hover:bg-primary-soft",
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      <q.icon className="size-4" strokeWidth={1.75} aria-hidden />
                      {i < 2 ? `+ ${q.label}` : q.label}
                    </span>
                    <kbd className={cx("rounded-sm px-1.5 font-mono text-label", i === 0 ? "bg-white/20" : "bg-surface")}>{q.key}</kbd>
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Input terakhir">
              <ul className="flex flex-col divide-y divide-nested">
                {[
                  ["10.58", "Kep-D-02", "Posko layanan terpadu"],
                  ["10.55", "Ringkasan", "Ringkasan Situasi diterbitkan"],
                  ["10.52", "Kep-F-03", "Jalur distribusi alternatif"],
                ].map(([t, id, what]) => (
                  <li key={id} className="flex items-center gap-3 py-2.5 text-table">
                    <span className="text-label text-muted">{t}</span>
                    <IdChip>{id}</IdChip>
                    <span className="flex-1 truncate">{what}</span>
                    <button type="button" className="focus-ring rounded-sm text-label font-medium text-primary">Koreksi</button>
                  </li>
                ))}
              </ul>
            </Card>
          </main>

          {/* Laci "Catat keputusan" */}
          <aside className="card flex flex-col gap-4 p-5 shadow-deep lg:sticky lg:top-[88px]" aria-label="Catat keputusan">
            <header className="flex items-center justify-between">
              <h2 className="font-display text-h2 font-bold">Catat keputusan</h2>
              <button type="button" className="focus-ring rounded-button p-2 text-muted hover:bg-nested" aria-label="Tutup">
                <X className="size-4" strokeWidth={1.75} />
              </button>
            </header>
            <div className="flex flex-wrap items-center gap-2">
              {["A", "B", "C", "D", "E", "F"].map((g) => (
                <button key={g} type="button" className={cx("focus-ring size-10 rounded-full text-table font-semibold", g === "D" ? "bg-primary text-on-primary" : "bg-nested")}>
                  {g}
                </button>
              ))}
              <span className="ml-auto flex gap-1.5">
                <Pill tone="primary">Babak II</Pill>
                <Pill tone="primary">Inject 2</Pill>
              </span>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Apa <span className="text-danger">(wajib)</span></span>
              <input className={field} defaultValue="Posko layanan kesehatan bergerak di Kab. X" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Mengapa</span>
              <input className={field} placeholder="Alasan singkat" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-label font-medium">Penanggung jawab</span>
                <input className={field} defaultValue="Dinkes Prov. (sim)" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label font-medium">Kapan</span>
                <input className={field} defaultValue="15.00 WIT" />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Ukuran keberhasilan</span>
              <input className={field} placeholder="Mis. antrean turun di bawah 30 menit" />
            </label>
            <div className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Urgensi</span>
              <div className="flex gap-1 rounded-full bg-nested p-1 text-label font-medium">
                {["Tinggi", "Sedang", "Rendah"].map((u) => (
                  <span key={u} className={cx("flex-1 rounded-full py-1.5 text-center", u === "Tinggi" ? "bg-primary text-on-primary" : "text-muted")}>{u}</span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Ranah kewenangan</span>
              <div className="grid grid-cols-2 gap-1 rounded-[18px] bg-nested p-1 text-label font-medium">
                {["Tidak relevan", "Penegakan hukum", "OMSP perbantuan", "Keputusan politik negara"].map((u) => (
                  <span key={u} className={cx("rounded-full px-2 py-1.5 text-center", u === "Tidak relevan" ? "bg-primary text-on-primary" : "text-muted")}>{u}</span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-label font-medium">Dampak masyarakat</span>
              <div className="flex flex-wrap gap-1.5">
                {impactAspects.map((a, i) => (
                  <Pill key={a} tone={i < 4 ? "success" : i === 4 ? "neutral" : "warning"}>
                    {a} · {i < 4 ? "Ya" : i === 4 ? "Tidak" : "Belum"}
                  </Pill>
                ))}
              </div>
            </div>
            <label className="flex items-center justify-between rounded-nested bg-nested px-3 py-2.5">
              <span className="text-table">Perlu arahan pimpinan</span>
              <span className="relative inline-flex h-6 w-11 items-center rounded-full bg-outline/40">
                <span className="ml-0.5 size-5 rounded-full bg-surface shadow" />
              </span>
            </label>
            <footer className="flex items-center justify-between gap-3 border-t border-nested pt-4">
              <span className="flex items-center gap-2 text-label text-muted">
                <Ring value={71} size={36} stroke={4} label={false} />
                <span><strong className="block text-table text-ink">71%</strong>kelengkapan</span>
              </span>
              <div className="flex items-center gap-2">
                <Button>Simpan</Button>
                <Button variant="primary">Simpan & baru</Button>
              </div>
            </footer>
            <p className="-mt-2 text-right text-tiny text-muted">Ctrl+Enter</p>
          </aside>
        </div>
      </div>
    </Canvas>
  );
}
