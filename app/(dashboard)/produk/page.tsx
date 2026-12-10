import type { Metadata } from "next";
import { CheckCircle2, CircleDashed, Download, Loader } from "lucide-react";
import { Bar, Card, PageHeader, Pill, cx } from "@/components/ui";
import { criteria, products } from "@/lib/mock";

export const metadata: Metadata = { title: "Produk & Kriteria" };

const statusPill = {
  Siap: <Pill tone="success" icon={CheckCircle2}>Siap</Pill>,
  Sedang: <Pill tone="info" icon={Loader}>Sedang</Pill>,
  Belum: <Pill tone="neutral" icon={CircleDashed}>Belum</Pill>,
};

export default function ProdukPage() {
  const ready = products.filter((p) => p.status === "Siap").length;
  return (
    <>
      <PageHeader title="Produk & kriteria" subtitle="Sepuluh produk akhir latihan dan kriteria keberhasilan" />
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-2">
        <Card title={`Produk akhir (${ready}/${products.length} siap)`}>
          <ul className="flex flex-col divide-y divide-nested">
            {products.map((p, i) => (
              <li key={p.label} className="flex items-center gap-3 py-2.5">
                <span className="w-5 text-label font-semibold text-muted">{i + 1}</span>
                <span className="flex-1 text-table">{p.label}</span>
                {statusPill[p.status]}
                <span className="w-16 text-right">
                  {p.status === "Siap" && (
                    <button type="button" className="focus-ring inline-flex items-center gap-1 rounded-sm text-label font-medium text-primary">
                      <Download className="size-3.5" strokeWidth={1.75} aria-hidden /> Ekspor
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Kriteria keberhasilan">
          <ul className="flex flex-col divide-y divide-nested">
            {criteria.map((c) => (
              <li key={c.label} className="flex items-center gap-3 py-2.5">
                {c.auto ? (
                  <span className="inline-flex w-14 justify-center">
                    <Pill tone="primary">Otomatis</Pill>
                  </span>
                ) : (
                  <span className="inline-flex w-14 justify-center">
                    <input
                      type="checkbox"
                      defaultChecked={c.checked}
                      aria-label={c.label}
                      className="size-5 rounded-[6px] accent-[var(--primary)]"
                    />
                  </span>
                )}
                <span className="flex-1 text-table">{c.label}</span>
                {c.auto && (
                  <div className="flex w-40 items-center gap-2">
                    <Bar value={c.value} tone={c.value >= 100 ? "success" : c.value >= 80 ? "primary" : "warning"} className="flex-1" />
                    <span className={cx("w-10 text-right text-label font-semibold", c.value >= 100 ? "text-success" : c.value < 80 && "text-warning")}>
                      {c.text}
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
