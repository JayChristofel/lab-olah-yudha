import type { Metadata } from "next";
import { ChevronDown, ChevronRight, FileText } from "lucide-react";
import { Canvas, TopBar } from "@/components/shell";
import { Button, Card, cx } from "@/components/ui";
import { fmt, rubric, scoreCategory, scoreTotal, scores } from "@/lib/mock";

export const metadata: Metadata = { title: "Penilaian" };

export default function EvaluatorPage() {
  const values = scores.C;
  const total = scoreTotal(values);
  return (
    <Canvas>
      <div className="mx-auto flex min-h-screen max-w-[1280px] flex-col gap-3 p-3">
        <TopBar
          role="Evaluator"
          initials="EV"
          switcher={{ items: [{ label: "Dashboard", href: "/evaluasi" }, { label: "Penilaian", href: "/evaluator" }], active: "Penilaian" }}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h1 className="font-display text-h1 font-bold">Penilaian · Kelompok C · Babak II</h1>
          <div className="flex items-center gap-2">
            {["A", "B", "C", "D", "E", "F"].map((g) => (
              <button key={g} type="button" className={cx("focus-ring size-11 rounded-full text-table font-semibold", g === "C" ? "bg-eval text-white" : "bg-surface shadow-card")}>
                {g}
              </button>
            ))}
            <button type="button" className="focus-ring ml-2 inline-flex min-h-11 items-center gap-2 rounded-button bg-surface px-4 text-table shadow-card">
              Babak II <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[1fr_340px]">
          <Card>
            <ul className="flex flex-col divide-y divide-nested">
              {rubric.map((r, i) => {
                const expanded = r.key === "koordinasi";
                return (
                  <li key={r.key} className="flex flex-col gap-3 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      {expanded ? (
                        <ChevronDown className="size-4 text-muted" strokeWidth={1.75} aria-hidden />
                      ) : (
                        <ChevronRight className="size-4 text-muted" strokeWidth={1.75} aria-hidden />
                      )}
                      <span className="flex-1 text-table font-medium">
                        {r.label} <span className="text-muted">· {r.weight}%</span>
                      </span>
                      <div className="flex gap-1 rounded-[16px] bg-nested p-1" role="radiogroup" aria-label={r.label}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={values[i] === n}
                            className={cx("focus-ring size-12 rounded-button text-body font-semibold", values[i] === n ? "bg-eval text-white" : "text-muted hover:bg-surface")}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                    {expanded && (
                      <div className="ml-7 flex flex-col gap-2 rounded-nested bg-eval-soft px-4 py-3">
                        <p className="text-label font-semibold text-eval">Deskriptor skor 5</p>
                        <p className="text-table">
                          Kelompok aktif meminta dan memberi dukungan lintas sektor, tenggat dipenuhi, dan hasil koordinasi
                          tercermin dalam keputusan.
                        </p>
                        <p className="inline-flex items-center gap-1.5 text-label text-muted">
                          <FileText className="size-3.5" strokeWidth={1.75} aria-hidden /> Bukti: 2 catatan
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          <div className="flex flex-col gap-3 lg:sticky lg:top-[88px]">
            <Card title="Catatan cepat">
              <textarea
                rows={4}
                placeholder="Tulis pengamatan…"
                className="w-full rounded-input border border-outline bg-surface p-3 text-table focus:border-eval focus:ring-2 focus:ring-eval/20 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {rubric.map((r, i) => (
                  <span key={r.key} className={cx("rounded-full px-2.5 py-1 text-label font-medium", i === 2 ? "bg-eval text-white" : "bg-nested text-muted")}>
                    {i + 1} · {r.short}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-tiny text-muted">Pintasan 1–7 · N · Enter</span>
                <Button variant="eval">Simpan</Button>
              </div>
            </Card>
            <Card title="Nilai sementara">
              <p className="font-display text-display font-bold text-eval">{fmt(total)}</p>
              <p className="text-table text-muted">{scoreCategory(total)} · belum dibuka untuk peninjau</p>
            </Card>
          </div>
        </div>
      </div>
    </Canvas>
  );
}
