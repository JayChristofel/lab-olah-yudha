"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useState } from "react";
import { CheckCircle2, Clock, MessagesSquare, Send } from "lucide-react";
import { Drawer, HoldButton } from "@/components/interactive";
import { Button, Card, GroupChip, PageHeader, Pill, Td, Th, cx } from "@/components/ui";
import { type InjectStatus, ROUND_LABELS, ROUND_THEMES, hhmm, useStore } from "@/lib/store";
import { dimensions, injects } from "@/lib/mock";


// Linimasa 08.45–16.00 = 435 menit
const toPct = (hhmm: string) => {
  const [h, m] = hhmm.split(".").map(Number);
  return ((h * 60 + m - (8 * 60 + 45)) / 435) * 100;
};

const rounds = [
  { idx: 1, label: "Babak I", theme: "Situasi awal dan konsolidasi", from: "09.15", to: "10.15" },
  { idx: 2, label: "Babak II", theme: "Tekanan lintas sektor", from: "10.30", to: "12.00" },
  { idx: 3, label: "Babak III", theme: "Dampak nasional dan eksternal", from: "13.00", to: "14.30" },
  { idx: 4, label: "Babak IV", theme: "Keputusan terpadu dan pemulihan", from: "14.45", to: "16.00" },
];

/** Isi detail tiap inject (fiktif) */
const DETAIL: Record<number, { situation: string; requests: string[]; questions: string[]; output: string }> = {
  1: {
    situation: "Jaringan seluler di beberapa distrik terputus dan layanan administrasi kependudukan tertunda. Antrean bantuan sosial memanjang.",
    requests: ["Pemulihan jaringan darurat", "Layanan administrasi bergerak", "Penjadwalan ulang penyaluran bantuan"],
    questions: ["Siapa yang memimpin pemulihan konektivitas?", "Layanan apa yang diprioritaskan?", "Bagaimana warga mendapat informasi resmi?"],
    output: "Keputusan lima unsur dan rencana kesinambungan layanan.",
  },
  2: {
    situation: "Antrean di fasilitas kesehatan Kab. X meningkat dan stok obat menipis. Muncul ketegangan antarwarga di titik distribusi, dan beredar kabar yang belum terverifikasi tentang penghentian layanan.",
    requests: ["Tambahan tenaga kesehatan bergerak", "Pengamanan jalur distribusi obat", "Ruang dialog dengan tokoh adat", "Informasi publik yang terverifikasi", "Pendataan kelompok rentan", "Dukungan logistik bahan pokok"],
    questions: ["Siapa yang memimpin respons layanan?", "Apa dasar kewenangan pengamanan jalur?", "Bagaimana kelompok rentan dilindungi?", "Siapa juru bicara tunggal?", "Kapan situasi dinilai pulih?"],
    output: "Keputusan lima unsur, matriks koordinasi, dan penilaian dampak masyarakat.",
  },
  3: {
    situation: "Media luar negeri memberitakan situasi dengan data yang berbeda dari rilis resmi. Beberapa perwakilan asing meminta klarifikasi.",
    requests: ["Verifikasi data lapangan", "Naskah klarifikasi resmi", "Koordinasi dengan perwakilan diplomatik"],
    questions: ["Data mana yang menjadi rujukan tunggal?", "Siapa yang berbicara kepada pihak asing?", "Bagaimana mencegah disinformasi lanjutan?"],
    output: "Rilis terverifikasi dan rencana komunikasi eksternal.",
  },
  4: {
    situation: "Harga bahan pokok naik tajam dan pelaku usaha lokal menahan distribusi. Pemerintah pusat meminta usulan kebijakan terpadu.",
    requests: ["Operasi pasar terarah", "Insentif distribusi", "Usulan kebijakan lintas kementerian"],
    questions: ["Apa prioritas nasional yang diusulkan?", "Bagaimana dampak pada masyarakat adat?", "Apa ukuran keberhasilannya?"],
    output: "Keputusan terpadu dan rencana pemulihan.",
  },
};

const statusPill = (s: string) =>
  s === "Dibahas" ? (
    <Pill tone="success" icon={CheckCircle2}>Dibahas</Pill>
  ) : s === "Dirilis" ? (
    <Pill tone="primary" icon={Send}>Dirilis</Pill>
  ) : (
    <Pill tone="neutral" icon={Clock}>Terjadwal</Pill>
  );

export function SkenarioView() {
  const { s, dispatch, toast } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [dim, setDim] = useState<string | null>(null);
  const openNo = Number(params.get("inject")) || null;
  const open = injects.find((i) => i.no === openNo) ?? null;
  const setOpen = (no: number | null) => router.replace(no ? `/skenario?inject=${no}` : "/skenario", { scroll: false });
  const now = hhmm(s.clock);
  const shown = s.viewRound ?? s.roundIdx;
  const picked = rounds.find((r) => r.idx === shown);
  const pickedNo = ["", "I", "II", "III", "IV", ""][shown];
  const statusOf = (no: number) => s.injects[no] ?? "Terjadwal";
  const related = (no: number) => s.decisions.filter((d) => (no === 2 ? d.round === "II" : no === 1 ? d.round === "I" : false)).length;
  const setStatus = (no: number, st: InjectStatus) => {
    dispatch({ type: "inject", no, status: st });
    toast(st === "Dirilis" ? `Inject ${no} dirilis ke kelompok responden` : `Inject ${no} ditandai ${st.toLowerCase()}`, st === "Dirilis" ? "info" : "success");
  };
  return (
    <>
      <PageHeader title="Skenario & Inject" subtitle="Paket skenario psoiw-papua-default v1.0.0 · seluruh isi fiktif" />

      <div className="grid grid-cols-1 items-start gap-3">
        <div className="flex min-w-0 flex-col gap-3">
          <Card title="Linimasa babak" action={<span className="text-label text-muted">08.45–16.00 WIT</span>}>
            <div className="-mx-1 overflow-x-auto px-1 pt-1">
            <div className="min-w-[640px]">
            <div className="relative pt-8 pb-14">
              {/* segmen babak */}
              <div className="relative h-12 rounded-full bg-nested">
                {rounds.map((r) => {
                  const state = r.idx < s.roundIdx ? "done" : r.idx === s.roundIdx ? "active" : "todo";
                  return (
                  <motion.button
                    type="button"
                    key={r.label}
                    layout
                    aria-pressed={shown === r.idx}
                    aria-label={`Lihat ${r.label}`}
                    onClick={() => dispatch({ type: "view", idx: r.idx })}
                    className={cx(
                      "focus-ring absolute top-1 bottom-1 flex cursor-pointer flex-col justify-center overflow-hidden rounded-full px-3 text-left transition-[background-color,color,filter,box-shadow] duration-300 hover:brightness-95",
                      shown === r.idx && "ring-2 ring-primary ring-offset-2 ring-offset-nested",
                      state === "done" && "bg-success-soft text-success",
                      state === "active" && "bg-primary text-on-primary",
                      state === "todo" && "bg-surface text-muted",
                    )}
                    style={{ left: `${toPct(r.from)}%`, width: `${toPct(r.to) - toPct(r.from)}%` }}
                  >
                    <span className="truncate text-label font-semibold">{r.label}</span>
                    <span className="truncate text-tiny opacity-90">{r.theme}</span>
                  </motion.button>
                  );
                })}
              </div>
              {/* garis sekarang */}
              <div className="pointer-events-none absolute top-0 bottom-8 flex -translate-x-1/2 flex-col items-center transition-[left] duration-1000 ease-linear" style={{ left: `${Math.min(100, Math.max(0, toPct(now)))}%` }}>
                <span className="rounded-full bg-ink px-2 py-0.5 text-tiny font-semibold whitespace-nowrap text-canvas tabular-nums">
                  Sekarang {now}
                </span>
                <span className="w-0.5 flex-1 bg-ink" />
              </div>
              {/* penanda inject */}
              {injects.map((i) => {
                const st = statusOf(i.no);
                return (
                <button
                  type="button"
                  key={i.no}
                  onClick={() => setOpen(i.no)}
                  aria-label={`Buka Inject ${i.no}`}
                  className={cx("focus-ring group absolute bottom-0 flex -translate-x-1/2 flex-col items-center gap-1 rounded-sm transition-opacity", dim && !(i.dims as readonly string[]).includes(dim) && "opacity-30")}
                  style={{ left: `${toPct(i.at)}%` }}
                >
                  <span
                    className={cx(
                      "size-3 rounded-full border-2 transition-transform group-hover:scale-150",
                      st === "Dibahas" && "border-success bg-success",
                      st === "Dirilis" && "live-dot border-primary bg-primary text-primary",
                      st === "Terjadwal" && "border-outline bg-surface",
                    )}
                  />
                  <span className="text-tiny whitespace-nowrap text-ink group-hover:text-primary">
                    Inj {i.no} · {i.at}
                  </span>
                  <span className="text-tiny text-muted">{st}</span>
                </button>
                );
              })}
            </div>
            </div>
          </div>
            <div key={shown} className="nested fade-in flex flex-wrap items-center justify-between gap-3 px-4 py-3" role="status">
              <div>
                <p className="text-table font-semibold">
                  {ROUND_LABELS[shown]} · {ROUND_THEMES[shown]}
                  {shown === s.roundIdx && <span className="ml-2 text-label font-medium text-primary">sedang berjalan</span>}
                </p>
                <p className="text-label text-muted">
                  {picked ? `${picked.from}–${picked.to} WIT · Inject ${shown} (${statusOf(shown)}) · ${s.decisions.filter((d) => d.round === pickedNo).length} keputusan tercatat` : "Tidak ada inject pada sesi ini."}
                </p>
              </div>
              {picked && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" className="bg-surface shadow-card" onClick={() => setOpen(shown)}>Buka Inject {shown}</Button>
                  <Link href={`/keputusan?round=${pickedNo === "II" ? "II" : "I"}`} className={cx("focus-ring press inline-flex min-h-8 items-center pointer-coarse:min-h-11 rounded-button bg-primary px-3 text-label font-semibold text-on-primary", pickedNo !== "I" && pickedNo !== "II" && "hidden")}>
                    Lihat keputusan
                  </Link>
                </div>
              )}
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
                    <tr
                      key={i.no}
                      tabIndex={0}
                      onClick={() => setOpen(i.no)}
                      onKeyDown={(e) => e.key === "Enter" && setOpen(i.no)}
                      className={cx("cursor-pointer transition-colors hover:bg-nested/60 focus-visible:bg-primary-soft/40 focus-visible:outline-none", openNo === i.no && "bg-primary-soft/40")}
                    >
                      <Td className="font-semibold">{i.no}</Td>
                      <Td>{i.issue}</Td>
                      <Td className="text-muted">{i.objective}</Td>
                      <Td>
                        <div className="flex gap-1">{i.responders.map((g) => <GroupChip key={g} id={g} />)}</div>
                      </Td>
                      <Td>{statusPill(statusOf(i.no))}</Td>
                      <Td className="text-right font-medium">{statusOf(i.no) === "Terjadwal" ? "—" : i.decisions}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Peta dimensi skenario" action={<span className="text-label text-muted">Arahkan kursor ke dimensi untuk menyorot inject</span>}>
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
                    <tr key={d} onMouseEnter={() => setDim(d)} onMouseLeave={() => setDim(null)} onFocus={() => setDim(d)} onBlur={() => setDim(null)} tabIndex={0} className={cx("transition-colors focus-visible:outline-none", dim === d && "bg-primary-soft/40")}>
                      <Td className="py-2">{d}</Td>
                      {injects.map((i) => {
                        const on = (i.dims as readonly string[]).includes(d);
                        return (
                          <Td key={i.no} className="py-2 text-center">
                            <span
                              className={cx("inline-block size-4 rounded-full transition-transform duration-200", on ? "bg-primary" : "bg-nested", on && dim === d && "scale-125")}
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

      </div>

      <Drawer open={!!open} onClose={() => setOpen(null)} label={open ? `Inject ${open.no}` : "Inject"} width={460}>
        {open && (() => {
          const st = statusOf(open.no);
          const det = DETAIL[open.no];
          return (
            <div className="flex flex-col gap-4">
              <header className="pr-10">
                <div className="flex items-center gap-2">
                  <p className="text-label text-muted">Inject {open.no} · {open.at} WIT</p>
                  {statusPill(st)}
                </div>
                <h2 className="font-display text-h2 font-bold">{open.title}</h2>
              </header>
              <section className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <h3 className="text-label font-semibold">Informasi situasi</h3>
                  <Pill tone="warning">Fiktif</Pill>
                </div>
                <p className="text-table leading-relaxed text-muted">{det.situation}</p>
              </section>
              <section className="flex flex-col gap-1.5">
                <h3 className="text-label font-semibold">Permintaan bantuan</h3>
                <ul className="list-disc space-y-0.5 pl-5 text-table text-muted">{det.requests.map((r) => <li key={r}>{r}</li>)}</ul>
              </section>
              <section className="flex flex-col gap-1.5">
                <h3 className="text-label font-semibold">Kelompok responden</h3>
                <div className="flex gap-1">{open.responders.map((g) => <GroupChip key={g} id={g} />)}</div>
              </section>
              <section className="flex flex-col gap-1.5">
                <h3 className="text-label font-semibold">Pertanyaan pengendali</h3>
                <ol className="list-decimal space-y-0.5 pl-5 text-table text-muted">{det.questions.map((r) => <li key={r}>{r}</li>)}</ol>
              </section>
              <section className="flex flex-col gap-1.5">
                <h3 className="text-label font-semibold">Output wajib</h3>
                <p className="text-table text-muted">{det.output}</p>
              </section>
              <Link href={`/keputusan?round=${open.no === 1 ? "I" : "II"}`} className="nested focus-ring flex items-center justify-between px-3 py-2.5 transition-colors hover:bg-primary-soft/50">
                <span className="text-table font-medium">Keputusan terkait</span>
                <Pill tone="primary">{related(open.no) || (st === "Terjadwal" ? "—" : open.decisions)}</Pill>
              </Link>
              <div className="flex flex-col gap-2 border-t border-nested pt-4">
                {st === "Terjadwal" && (
                  <HoldButton onConfirm={() => setStatus(open.no, "Dirilis")}>
                    <Send className="size-4" strokeWidth={1.75} aria-hidden /> Tahan untuk merilis Inject {open.no}
                  </HoldButton>
                )}
                {st === "Dirilis" && (
                  <Button variant="primary" icon={MessagesSquare} onClick={() => setStatus(open.no, "Dibahas")}>Tandai sudah dibahas</Button>
                )}
                {st === "Dibahas" && <p className="text-center text-label text-success">Inject sudah dibahas oleh kelompok responden.</p>}
              </div>
            </div>
          );
        })()}
      </Drawer>
    </>
  );
}
