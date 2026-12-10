import type { Metadata } from "next";
import { CheckCircle2, CircleDot, ClockAlert, Inbox } from "lucide-react";
import { Card, PageHeader, Pill, cx, type Tone } from "@/components/ui";
import { coordinations } from "@/lib/mock";

export const metadata: Metadata = { title: "Koordinasi" };

const G = ["A", "B", "C", "D", "E", "F"];

// jumlah permintaan dari → ke (fiktif)
const counts: Record<string, number> = {
  "A-B": 1, "A-C": 2, "B-C": 2, "C-B": 1, "C-D": 1, "D-C": 2, "D-F": 1, "E-F": 2, "F-D": 2, "F-E": 1, "B-D": 1, "E-D": 1,
};

const statusMeta: Record<string, { tone: Tone; icon: typeof CheckCircle2 }> = {
  Terlambat: { tone: "warning", icon: ClockAlert },
  Terbuka: { tone: "info", icon: CircleDot },
  Diterima: { tone: "success", icon: Inbox },
  Selesai: { tone: "success", icon: CheckCircle2 },
};

export default function KoordinasiPage() {
  return (
    <>
      <PageHeader title="Koordinasi lintas sektor" subtitle="Permintaan dukungan antarkelompok, diurutkan menurut keterlambatan" />
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-12">
        <Card title="Matriks koordinasi" className="xl:col-span-5" action={<span className="text-label text-muted">Baris: dari · kolom: ke</span>}>
          <div className="grid grid-cols-[auto_repeat(6,minmax(0,1fr))] gap-1.5">
            <span />
            {G.map((g) => <span key={g} className="pb-1 text-center text-label font-semibold text-muted">Ke {g}</span>)}
            {G.map((from) => (
              <div key={from} className="contents">
                <span className="flex items-center pr-2 text-label font-semibold text-muted">Dari {from}</span>
                {G.map((to) => {
                  if (from === to) return <span key={to} className="aspect-square rounded-nested bg-nested/50" aria-hidden />;
                  const n = counts[`${from}-${to}`] ?? 0;
                  const late = from === "F" && to === "D";
                  return (
                    <div
                      key={to}
                      className={cx(
                        "flex aspect-square flex-col items-center justify-center rounded-nested",
                        n === 0 ? "bg-nested" : "bg-primary-soft",
                        late && "bg-warning-soft ring-2 ring-warning",
                      )}
                      title={late ? "Terlambat 7 mnt" : undefined}
                    >
                      <span className={cx("font-display text-h3 font-bold", n === 0 ? "text-muted/60" : late ? "text-warning" : "text-on-primary-soft")}>
                        {n || "·"}
                      </span>
                      {late && <span className="text-tiny leading-none text-warning">+7 mnt</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="inline-flex items-center gap-1.5 text-label text-warning">
            <ClockAlert className="size-3.5" strokeWidth={1.75} aria-hidden /> F → D terlambat 7 mnt
          </p>
        </Card>

        <Card title="Permintaan dukungan" className="xl:col-span-7" action={<Pill tone="warning" icon={ClockAlert}>1 terlambat</Pill>}>
          <ul className="flex flex-col gap-2">
            {coordinations.map((c) => {
              const m = statusMeta[c.status];
              return (
                <li key={c.from + c.to + c.topic} className={cx("nested flex flex-wrap items-center gap-3 px-4 py-3", c.status === "Terlambat" && "ring-1 ring-warning")}>
                  <span className="font-display text-h3 font-bold whitespace-nowrap">
                    {c.from} → {c.to}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-table font-medium">{c.topic}</p>
                    <p className="text-label text-muted">
                      Bentuk: {c.form} · Tenggat {c.due} WIT
                    </p>
                  </div>
                  <Pill tone={m.tone} icon={m.icon}>
                    {c.status}
                    {"late" in c && ` · ${c.late} mnt`}
                  </Pill>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
