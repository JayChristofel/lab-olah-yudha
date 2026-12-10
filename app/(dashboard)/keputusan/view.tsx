"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Compass, Download, UserX } from "lucide-react";
import { AnimatedNumber, Drawer, Empty, FilterChip, SearchBox, Tabs, TriChip } from "@/components/interactive";
import { Button, Card, GroupChip, IdChip, PageHeader, Pill, Ring, Td, Th, cx } from "@/components/ui";
import { downloadCSV } from "@/lib/csv";
import { impactAspects } from "@/lib/mock";
import { type Answer, type DecisionRec, completeness, hhmm, useStore } from "@/lib/store";

const GROUPS = ["Semua", "A", "B", "C", "D", "E", "F"] as const;
const ROUNDS = ["Semua", "I", "II"] as const;
const DOMAINS = [
  { label: "Tidak relevan", cls: "bg-outline/50" },
  { label: "Penegakan hukum", cls: "bg-info" },
  { label: "OMSP perbantuan", cls: "bg-warning" },
  { label: "Keputusan politik negara", cls: "bg-danger" },
];
type SortKey = "time" | "completeness" | "urgency";
const URG_RANK = { TINGGI: 3, SEDANG: 2, RENDAH: 1 } as Record<string, number>;

export function KeputusanView() {
  const { s, dispatch, toast } = useStore();
  const params = useSearchParams();
  const router = useRouter();

  const [group, setGroup] = useState<(typeof GROUPS)[number]>(() => {
    const g = params.get("group");
    return (GROUPS as readonly string[]).includes(g ?? "") ? (g as (typeof GROUPS)[number]) : "Semua";
  });
  const [round, setRound] = useState<(typeof ROUNDS)[number]>(() => {
    const r = params.get("round");
    return (ROUNDS as readonly string[]).includes(r ?? "") ? (r as (typeof ROUNDS)[number]) : "Semua";
  });
  const [onlyDirection, setOnlyDirection] = useState(false);
  const [onlyNoPic, setOnlyNoPic] = useState(false);
  const [onlyHigh, setOnlyHigh] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "time", dir: -1 });
  const openId = params.get("id");
  const open = s.decisions.find((d) => d.id === openId) ?? null;

  const setOpen = (id: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (id) sp.set("id", id);
    else sp.delete("id");
    router.replace(`/keputusan${sp.size ? `?${sp}` : ""}`, { scroll: false });
  };

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = s.decisions.filter(
      (d) =>
        (group === "Semua" || d.group === group) &&
        (round === "Semua" || d.round === round) &&
        (!onlyDirection || d.needsDirection) &&
        (!onlyNoPic || !d.pic) &&
        (!onlyHigh || d.urgency === "TINGGI") &&
        (!t || [d.id, d.what, d.pic ?? ""].some((x) => x.toLowerCase().includes(t))),
    );
    const val = (d: DecisionRec) => (sort.key === "time" ? d.time : sort.key === "completeness" ? d.completeness : URG_RANK[d.urgency]);
    return [...list].sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * sort.dir);
  }, [s.decisions, group, round, onlyDirection, onlyNoPic, onlyHigh, q, sort]);

  const perGroup = GROUPS.slice(1).map((g) => ({ g, n: rows.filter((d) => d.group === g).length }));
  const maxN = Math.max(1, ...perGroup.map((x) => x.n));
  const avg = rows.length ? Math.round(rows.reduce((a, d) => a + d.completeness, 0) / rows.length) : 0;
  const domains = DOMAINS.map((d) => ({ ...d, pct: rows.length ? Math.round((rows.filter((r) => r.domain === d.label).length / rows.length) * 100) : 0 }));
  const filtered = group !== "Semua" || round !== "Semua" || onlyDirection || onlyNoPic || onlyHigh || q;

  const clear = () => {
    setGroup("Semua");
    setRound("Semua");
    setOnlyDirection(false);
    setOnlyNoPic(false);
    setOnlyHigh(false);
    setQ("");
  };

  const sortBy = (key: SortKey) => setSort((x) => ({ key, dir: x.key === key ? (-x.dir as 1 | -1) : -1 }));
  const sortTh = (k: SortKey, label: string) => (
    <Th>
      <button type="button" onClick={() => sortBy(k)} className="focus-ring inline-flex items-center gap-1 rounded-sm hover:text-ink" aria-label={`Urutkan menurut ${label}`}>
        {label}
        {sort.key === k && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
      </button>
    </Th>
  );

  const exportCsv = () => {
    downloadCSV("keputusan.csv", [
      ["ID", "Kelompok", "Babak", "Apa", "Penanggung jawab", "Kapan", "Urgensi", "Kelengkapan", "Ranah"],
      ...rows.map((d) => [d.id, d.group, d.round, d.what, d.pic ?? "", d.when, d.urgency, `${d.completeness}%`, d.domain]),
    ]);
    toast(`${rows.length} keputusan diekspor ke CSV`, "success");
  };

  return (
    <>
      <PageHeader title="Keputusan" subtitle={`${rows.length} dari ${s.decisions.length} keputusan`}>
        <SearchBox value={q} onChange={setQ} placeholder="Cari ID, apa, atau PJ…" label="Cari keputusan" />
        <Button size="sm" icon={Download} onClick={exportCsv}>Ekspor CSV</Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2 px-1">
        <Tabs label="Babak" items={ROUNDS} value={round} onChange={setRound} />
        <Tabs label="Kelompok" items={GROUPS} value={group} onChange={setGroup} />
        <FilterChip active={onlyHigh} onClick={() => setOnlyHigh((v) => !v)} count={s.decisions.filter((d) => d.urgency === "TINGGI").length}>Urgensi tinggi</FilterChip>
        <FilterChip active={onlyDirection} onClick={() => setOnlyDirection((v) => !v)} count={s.decisions.filter((d) => d.needsDirection).length}>Perlu arahan</FilterChip>
        <FilterChip active={onlyNoPic} onClick={() => setOnlyNoPic((v) => !v)} count={s.decisions.filter((d) => !d.pic).length}>Belum ada PJ</FilterChip>
        {filtered && (
          <button type="button" onClick={clear} className="focus-ring fade-in rounded-sm px-2 text-label font-medium text-primary hover:underline">
            Hapus filter
          </button>
        )}
      </div>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card title="Jumlah per kelompok">
          <div className="flex flex-col gap-1.5">
            {perGroup.map(({ g, n }) => (
              <button key={g} type="button" onClick={() => setGroup(group === g ? "Semua" : g)} className={cx("focus-ring group flex items-center gap-2 rounded-sm text-label", group !== "Semua" && group !== g && "opacity-45")}>
                <span className="w-3 font-semibold">{g}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-nested">
                  <motion.div className="h-full rounded-full bg-primary group-hover:opacity-80" animate={{ width: `${(n / maxN) * 100}%` }} transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }} />
                </div>
                <span className="w-5 text-right font-medium tabular-nums">{n}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card title="Kelengkapan rata-rata">
          <div className="flex flex-1 items-center gap-4">
            <Ring value={avg} size={92} stroke={10} label={false} />
            <div>
              <p className="font-display text-display font-bold"><AnimatedNumber value={avg} suffix="%" /></p>
              <p className="text-label text-muted">7 unsur × 70% + 9 aspek dampak × 30%</p>
            </div>
          </div>
        </Card>
        <Card title="Ranah kewenangan">
          <div className="flex h-4 overflow-hidden rounded-full bg-nested">
            {domains.map((d) => <motion.div key={d.label} className={d.cls} animate={{ width: `${d.pct}%` }} transition={{ duration: 0.5 }} />)}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-label">
            {domains.map((d) => (
              <li key={d.label} className="flex items-center gap-1.5">
                <span className={cx("size-2.5 rounded-[3px]", d.cls)} />
                <span className="text-muted">{d.label}</span>
                <span className="ml-auto font-medium tabular-nums">{d.pct}%</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <Card>
        {/* ponsel: daftar kartu; layar lebar: tabel */}
        <ul className="flex flex-col gap-2 md:hidden">
          {rows.map((d) => (
            <li key={d.id}>
              <button type="button" onClick={() => setOpen(d.id)} className="nested focus-ring press flex w-full flex-col gap-2 px-3 py-3 text-left">
                <span className="flex w-full items-center gap-2">
                  <IdChip>{d.id}</IdChip>
                  <GroupChip id={d.group} />
                  <span className="text-label text-muted tabular-nums">Babak {d.round} · {d.time}</span>
                  <span className="ml-auto"><Ring value={d.completeness} size={26} stroke={3.5} /></span>
                </span>
                <span className="text-table font-medium">{d.what}</span>
                <span className="text-label text-muted">{d.pic ?? "Belum ada penanggung jawab"} · {d.domain}</span>
                <span className="flex flex-wrap gap-1.5">
                  <Pill tone={d.urgency === "TINGGI" ? "danger" : d.urgency === "SEDANG" ? "info" : "neutral"} icon={d.urgency === "TINGGI" ? ArrowUpRight : undefined}>{d.urgency}</Pill>
                  {d.needsDirection && <Pill tone="warning" icon={Compass}>Perlu arahan</Pill>}
                  {!d.pic && <Pill tone="warning" icon={UserX}>Belum ada PJ</Pill>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="md:hidden">
          {rows.length === 0 && <Empty action={<Button size="sm" onClick={clear}>Hapus filter</Button>}>Tidak ada keputusan yang cocok dengan filter.</Empty>}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[920px] border-collapse">
            <thead className="border-b border-nested">
              <tr>
                <Th>ID</Th>
                <Th>Kelompok</Th>
                <Th>Babak</Th>
                <Th>Apa</Th>
                <Th>Penanggung jawab</Th>
                {sortTh("time", "Dicatat")}
                {sortTh("urgency", "Urgensi")}
                {sortTh("completeness", "Kelengkapan")}
                <Th>Ranah</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nested">
              <AnimatePresence initial={false}>
                {rows.map((d) => (
                  <motion.tr
                    key={d.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setOpen(d.id)}
                    onKeyDown={(e) => e.key === "Enter" && setOpen(d.id)}
                    tabIndex={0}
                    className={cx("cursor-pointer transition-colors hover:bg-nested/60 focus-visible:bg-primary-soft/40 focus-visible:outline-none", openId === d.id && "bg-primary-soft/40")}
                  >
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
                    <Td className="whitespace-nowrap text-muted tabular-nums">{d.time} WIT</Td>
                    <Td>
                      <Pill tone={d.urgency === "TINGGI" ? "danger" : d.urgency === "SEDANG" ? "info" : "neutral"} icon={d.urgency === "TINGGI" ? ArrowUpRight : undefined}>
                        {d.urgency}
                      </Pill>
                    </Td>
                    <Td><Ring value={d.completeness} size={22} stroke={3} /></Td>
                    <Td className="text-muted">{d.domain}</Td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {rows.length === 0 && (
            <Empty action={<Button size="sm" onClick={clear}>Hapus filter</Button>}>Tidak ada keputusan yang cocok dengan filter.</Empty>
          )}
        </div>
      </Card>

      <Drawer open={!!open} onClose={() => setOpen(null)} label={open ? `Detail ${open.id}` : "Detail keputusan"} width={460}>
        {open && <DecisionDetail d={open} onSave={(next, change) => {
          const at = hhmm(s.clock);
          dispatch({ type: "upsertDecision", d: { ...next, completeness: completeness(next), history: [...(next.history ?? []), { at, by: "Pimpinan Latihan", reason: "Perubahan dari dashboard", change }] } });
          toast(`${next.id} diperbarui`, "success");
        }} />}
      </Drawer>
    </>
  );
}

function DecisionDetail({ d, onSave }: { d: DecisionRec; onSave: (d: DecisionRec, change: string) => void }) {
  const [pic, setPic] = useState("");
  const impacts: Answer[] = d.impacts ?? Array(9).fill("Belum");

  const fields: [string, string | undefined][] = [
    ["Apa", d.what],
    ["Mengapa", d.why],
    ["Siapa", d.pic ? `${d.pic}${d.support?.length ? ` · pendukung: ${d.support.join(", ")}` : ""}` : undefined],
    ["Kapan", `Berlaku ${d.when} WIT`],
    ["Ukuran", d.measure],
  ];

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1 pr-10">
        <div className="flex flex-wrap items-center gap-2">
          <IdChip>{d.id}</IdChip>
          <GroupChip id={d.group} />
          <span className="text-label text-muted">Babak {d.round} · {d.time} WIT</span>
        </div>
        <h2 className="font-display text-h2 font-bold">{d.what}</h2>
        <div className="flex items-center gap-2 pt-1">
          <Ring value={d.completeness} size={28} stroke={3.5} />
          <span className="text-label text-muted">kelengkapan</span>
        </div>
      </header>

      {d.needsDirection && (
        <div className="fade-in flex items-center justify-between gap-3 rounded-nested bg-warning-soft px-3 py-2.5">
          <span className="inline-flex items-center gap-2 text-table text-warning"><Compass className="size-4" strokeWidth={1.75} /> Menunggu arahan pimpinan</span>
          <Button size="sm" variant="primary" icon={Check} onClick={() => onSave({ ...d, needsDirection: false }, "Arahan pimpinan diberikan")}>Beri arahan</Button>
        </div>
      )}

      <dl className="grid grid-cols-1 gap-2">
        {fields.map(([k, v]) => (
          <div key={k} className="nested px-3 py-2">
            <dt className="text-label text-muted">{k}</dt>
            <dd className={cx("text-table", !v && "text-warning")}>{v ?? "Belum diisi"}</dd>
          </div>
        ))}
      </dl>

      {!d.pic && (
        <form
          className="fade-in flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (pic.trim()) onSave({ ...d, pic: pic.trim() }, `PJ ditetapkan: “${pic.trim()}”`);
          }}
        >
          <label className="flex flex-1 flex-col gap-1 text-label text-muted">
            Tetapkan penanggung jawab
            <input value={pic} onChange={(e) => setPic(e.target.value)} placeholder="mis. Disperindag (sim)" className="h-10 rounded-input border border-outline bg-surface px-3 text-table text-ink focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" />
          </label>
          <Button size="md" variant="primary" type="submit" disabled={!pic.trim()}>Simpan</Button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-2 text-table">
        <div><p className="text-label text-muted">Dasar hukum</p><p>{d.domain === "Tidak relevan" ? "Tidak relevan" : d.legal ?? "—"}</p></div>
        <div><p className="text-label text-muted">Risiko & mitigasi</p><p>{d.risk ?? "—"}</p></div>
      </div>

      <section className="flex flex-col gap-1.5">
        <h3 className="text-label font-semibold">Dampak masyarakat <span className="font-normal text-muted">· klik untuk mengubah</span></h3>
        <div className="flex flex-wrap gap-1.5">
          {impactAspects.map((a, i) => (
            <TriChip
              key={a}
              label={a}
              value={impacts[i]}
              onChange={(v) => {
                const next = [...impacts];
                next[i] = v;
                onSave({ ...d, impacts: next }, `Dampak “${a}”: ${impacts[i]} → ${v}`);
              }}
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-1.5">
        <h3 className="text-label font-semibold">Riwayat</h3>
        {(d.history ?? []).length === 0 && <p className="text-label text-muted">Belum ada perubahan.</p>}
        <ol className="flex flex-col gap-1.5">
          {[...(d.history ?? [])].reverse().map((h, i) => (
            <li key={i} className="nested fade-in px-3 py-2 text-table">
              <p>{h.change}</p>
              <p className="text-label text-muted">{h.reason} · {h.by} · {h.at}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
