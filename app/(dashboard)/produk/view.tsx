"use client";

import { useState } from "react";
import { Check, CheckCircle2, CircleDashed, Download, Loader } from "lucide-react";
import { Tabs } from "@/components/interactive";
import { Bar, Button, Card, PageHeader, Pill, cx } from "@/components/ui";
import { downloadCSV } from "@/lib/csv";
import { criteria, impactAspects, products, rubric } from "@/lib/mock";
import { useStore } from "@/lib/store";

const FILTERS = ["Semua", "Siap", "Sedang", "Belum"] as const;

const statusPill = {
  Siap: <Pill tone="success" icon={CheckCircle2}>Siap</Pill>,
  Sedang: <Pill tone="info" icon={Loader}>Sedang</Pill>,
  Belum: <Pill tone="neutral" icon={CircleDashed}>Belum</Pill>,
};

export function ProdukView() {
  const { s, dispatch, toast } = useStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Semua");
  const ready = products.filter((p) => p.status === "Siap").length;
  const met = criteria.filter((c) => (c.auto ? c.value >= 100 : s.criteria[c.label])).length;

  const exportProduct = (label: string) => {
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (label.toLowerCase().includes("keputusan") || label.toLowerCase().includes("rekomendasi")) {
      downloadCSV(`${slug}.csv`, [["ID", "Kelompok", "Apa", "PJ", "Kapan", "Kelengkapan"], ...s.decisions.map((d) => [d.id, d.group, d.what, d.pic ?? "", d.when, `${d.completeness}%`])]);
    } else if (label.toLowerCase().includes("koordinasi")) {
      downloadCSV(`${slug}.csv`, [["Dari", "Ke", "Topik", "Bentuk", "Tenggat", "Status"], ...s.coords.map((c) => [c.from, c.to, c.topic, c.form, c.due, c.status])]);
    } else if (label.toLowerCase().includes("dampak")) {
      downloadCSV(`${slug}.csv`, [["ID", ...impactAspects], ...s.decisions.map((d) => [d.id, ...(d.impacts ?? [])])]);
    } else {
      downloadCSV(`${slug}.csv`, [["Kelompok", ...rubric.map((r) => r.short)], ...Object.entries(s.scores).map(([g, v]) => [g, ...v])]);
    }
    toast(`“${label}” diekspor`, "success");
  };

  return (
    <>
      <PageHeader title="Produk & kriteria" subtitle="Sepuluh produk akhir latihan dan kriteria keberhasilan">
        <Button
          size="sm"
          icon={Download}
          onClick={() => {
            downloadCSV("ringkasan-produk.csv", [["No", "Produk", "Status"], ...products.map((p, i) => [i + 1, p.label, p.status])]);
            toast("Daftar produk diekspor", "success");
          }}
        >
          Ekspor daftar
        </Button>
      </PageHeader>
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-2">
        <Card title={`Produk akhir (${ready}/${products.length} siap)`} action={<Tabs label="Status produk" size="sm" items={FILTERS} value={filter} onChange={setFilter} />}>
          <div className="flex h-2 overflow-hidden rounded-full bg-nested">
            <div className="bar-fill bg-success" style={{ width: `${(ready / products.length) * 100}%` }} />
            <div className="bar-fill bg-info" style={{ width: `${(products.filter((p) => p.status === "Sedang").length / products.length) * 100}%` }} />
          </div>
          <ul className="flex flex-col divide-y divide-nested">
            {products.map((p, i) => (filter !== "Semua" && p.status !== filter ? null :
              <li key={p.label} className="fade-in -mx-2 flex items-center gap-3 rounded-button px-2 py-2.5 transition-colors hover:bg-nested/60">
                <span className="w-5 text-label font-semibold text-muted">{i + 1}</span>
                <span className="flex-1 text-table">{p.label}</span>
                {statusPill[p.status]}
                <span className="w-16 text-right">
                  {p.status === "Siap" && (
                    <button type="button" onClick={() => exportProduct(p.label)} className="focus-ring press inline-flex items-center gap-1 rounded-sm text-label font-medium text-primary hover:underline">
                      <Download className="size-3.5" strokeWidth={1.75} aria-hidden /> Ekspor
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Kriteria keberhasilan" action={<Pill tone={met === criteria.length ? "success" : "primary"} icon={Check}>{met}/{criteria.length} terpenuhi</Pill>}>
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
                      checked={!!s.criteria[c.label]}
                      onChange={(e) => {
                        dispatch({ type: "criterion", label: c.label, value: e.target.checked });
                        toast(e.target.checked ? `Kriteria terpenuhi: ${c.label}` : `Kriteria dibuka kembali: ${c.label}`, e.target.checked ? "success" : "info");
                      }}
                      aria-label={c.label}
                      className="size-5 cursor-pointer rounded-[6px] accent-[var(--primary)] transition-transform active:scale-90"
                    />
                  </span>
                )}
                <span className={cx("flex-1 text-table transition-colors", !c.auto && !s.criteria[c.label] && "text-muted")}>{c.label}</span>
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
