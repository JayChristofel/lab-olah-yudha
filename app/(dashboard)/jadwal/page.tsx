import type { Metadata } from "next";
import { Check, CheckCircle2 } from "lucide-react";
import { Bar, Card, PageHeader, Pill, Ring, cx } from "@/components/ui";
import { personnel, prepChecklist, rundown } from "@/lib/mock";

export const metadata: Metadata = { title: "Jadwal & Persiapan" };

export default function JadwalPage() {
  return (
    <>
      <PageHeader title="Jadwal & persiapan" subtitle="Rundown hari H dan kesiapan personel" />
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-12">
        <Card title="Rundown hari H" className="xl:col-span-7">
          <ol className="relative flex flex-col">
            {rundown.map((r, i) => (
              <li key={r.at + r.label} className="relative flex gap-4 pb-1">
                <div className="flex w-12 shrink-0 justify-end pt-2.5 text-label font-medium text-muted">{r.at}</div>
                <div className="relative flex flex-col items-center">
                  <span
                    className={cx(
                      "z-10 mt-2 flex size-6 items-center justify-center rounded-full",
                      r.state === "done" && "bg-success-soft text-success",
                      r.state === "active" && "bg-primary text-on-primary ring-4 ring-primary-soft",
                      r.state === "todo" && "border-2 border-nested bg-surface",
                    )}
                  >
                    {r.state === "done" && <Check className="size-3.5" strokeWidth={2.5} aria-label="selesai" />}
                    {r.state === "active" && <span className="size-2 rounded-full bg-on-primary" />}
                  </span>
                  {i < rundown.length - 1 && <span className="w-0.5 flex-1 bg-nested" />}
                </div>
                <div
                  className={cx(
                    "mb-1 flex flex-1 flex-wrap items-center justify-between gap-2 rounded-nested px-3 py-2",
                    r.state === "active" && "bg-primary-soft",
                  )}
                >
                  <span className={cx("text-table", r.state === "todo" ? "text-muted" : "font-medium text-ink")}>{r.label}</span>
                  {"note" in r && r.note && (
                    <span className={cx("text-label", r.state === "active" ? "font-semibold text-on-primary-soft" : "text-warning")}>{r.note}</span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <div className="flex flex-col gap-3 xl:col-span-5">
          <Card title="Persiapan H-7 sampai H" action={<Pill tone="success" icon={CheckCircle2}>8/8 selesai</Pill>}>
            <div className="flex items-start gap-4">
              <Ring value={100} size={72} stroke={8} label={false} />
              <ul className="flex flex-1 flex-col gap-1.5">
                {prepChecklist.map((p) => (
                  <li key={p.at} className="flex items-center gap-2 text-table">
                    <span className="w-8 text-label font-semibold text-muted">{p.at}</span>
                    <span className="flex-1">{p.label}</span>
                    <Check className="size-4 text-success" strokeWidth={2} aria-label="selesai" />
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card title="Personel">
            <ul className="flex flex-col gap-3">
              {personnel.map((p) => {
                const full = p.have >= p.need;
                return (
                  <li key={p.role} className="flex flex-col gap-1">
                    <div className="flex justify-between text-table">
                      <span>{p.role}</span>
                      <span className={cx("font-semibold", full ? "text-success" : "text-warning")}>
                        {p.have}/{p.need}
                      </span>
                    </div>
                    <Bar value={p.have} max={p.need} tone={full ? "success" : "warning"} />
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
