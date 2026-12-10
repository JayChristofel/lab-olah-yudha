"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Check, CheckCircle2, CircleDot, ClockAlert, Inbox, Plus } from "lucide-react";
import { Empty, Modal, Tabs } from "@/components/interactive";
import { Button, Card, PageHeader, Pill, cx, type Tone } from "@/components/ui";
import { type CoordStatus, hhmm, useStore } from "@/lib/store";

const G = ["A", "B", "C", "D", "E", "F"];
const STATUS = ["Semua", "Terlambat", "Terbuka", "Diterima", "Selesai"] as const;
const FORMS = ["kesinambungan layanan", "dukungan sarana", "legalitas", "informasi", "dukungan kebijakan", "personel"];

// permintaan lama (fiktif) yang tidak lagi tampil sebagai kartu, tetap dihitung di matriks
const history: Record<string, number> = { "A-B": 1, "A-C": 2, "B-C": 1, "C-D": 1, "D-C": 1, "D-F": 1, "E-F": 1, "F-D": 1, "F-E": 1, "B-D": 1, "E-D": 1 };

const statusMeta: Record<CoordStatus, { tone: Tone; icon: typeof CheckCircle2 }> = {
  Terlambat: { tone: "warning", icon: ClockAlert },
  Terbuka: { tone: "info", icon: CircleDot },
  Diterima: { tone: "success", icon: Inbox },
  Selesai: { tone: "success", icon: CheckCircle2 },
};
const ORDER: Record<CoordStatus, number> = { Terlambat: 0, Terbuka: 1, Diterima: 2, Selesai: 3 };

export function KoordinasiView() {
  const { s, dispatch, toast } = useStore();
  const [status, setStatus] = useState<(typeof STATUS)[number]>("Semua");
  const [pair, setPair] = useState<string | null>(null);
  const [form, setForm] = useState(false);

  const counts = useMemo(() => {
    const c: Record<string, number> = { ...history };
    s.coords.forEach((x) => (c[`${x.from}-${x.to}`] = (c[`${x.from}-${x.to}`] ?? 0) + 1));
    return c;
  }, [s.coords]);

  const list = s.coords
    .filter((c) => (status === "Semua" || c.status === status) && (!pair || `${c.from}-${c.to}` === pair))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.due.localeCompare(b.due));
  const late = s.coords.filter((c) => c.status === "Terlambat");

  const move = (id: string, st: CoordStatus, label: string) => {
    dispatch({ type: "coordStatus", id, status: st });
    toast(label, "success");
  };

  return (
    <>
      <PageHeader title="Koordinasi lintas sektor" subtitle="Permintaan dukungan antarkelompok, diurutkan menurut keterlambatan">
        <Button size="sm" variant="primary" icon={Plus} onClick={() => setForm(true)}>Permintaan baru</Button>
      </PageHeader>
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
                  const key = `${from}-${to}`;
                  const n = counts[key] ?? 0;
                  const lateC = late.find((c) => c.from === from && c.to === to);
                  const sel = pair === key;
                  return (
                    <button
                      type="button"
                      key={to}
                      disabled={n === 0}
                      onClick={() => setPair(sel ? null : key)}
                      aria-pressed={sel}
                      aria-label={`${from} ke ${to}: ${n} permintaan${lateC ? `, terlambat ${lateC.late ?? ""} menit` : ""}`}
                      className={cx(
                        "focus-ring press flex aspect-square flex-col items-center justify-center rounded-nested transition-all duration-150 disabled:cursor-default",
                        n === 0 ? "bg-nested" : "bg-primary-soft hover:brightness-95",
                        lateC && "bg-warning-soft ring-2 ring-warning",
                        sel && "bg-primary ring-2 ring-primary ring-offset-2 ring-offset-surface",
                        pair && !sel && n > 0 && "opacity-50",
                      )}
                    >
                      <span className={cx("font-display text-h3 font-bold", n === 0 ? "text-muted/60" : sel ? "text-on-primary" : lateC ? "text-warning" : "text-on-primary-soft")}>
                        {n || "·"}
                      </span>
                      {lateC && !sel && <span className="text-tiny leading-none text-warning">+{lateC.late ?? 0} mnt</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          {late.length > 0 ? (
            <p className="inline-flex items-center gap-1.5 text-label text-warning">
              <ClockAlert className="size-3.5" strokeWidth={1.75} aria-hidden />
              {late.map((c) => `${c.from} → ${c.to} terlambat ${c.late ?? 0} mnt`).join(" · ")}
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-label text-success"><CheckCircle2 className="size-3.5" strokeWidth={1.75} aria-hidden /> Tidak ada yang terlambat</p>
          )}
        </Card>

        <Card
          title="Permintaan dukungan"
          className="xl:col-span-7"
          action={late.length > 0 ? <Pill tone="warning" icon={ClockAlert}>{late.length} terlambat</Pill> : <Pill tone="success" icon={CheckCircle2}>Tepat waktu</Pill>}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Tabs label="Status" items={STATUS} value={status} onChange={setStatus} size="sm" />
            {pair && (
              <button type="button" onClick={() => setPair(null)} className="focus-ring fade-in rounded-full bg-primary-soft px-3 py-1 text-label font-medium text-on-primary-soft">
                {pair.replace("-", " → ")} ✕
              </button>
            )}
          </div>
          <ul className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {list.map((c) => {
                const m = statusMeta[c.status];
                return (
                  <motion.li
                    key={c.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.22 }}
                    className={cx("nested flex flex-wrap items-center gap-3 px-4 py-3", c.status === "Terlambat" && "ring-1 ring-warning")}
                  >
                    <span className="font-display text-h3 font-bold whitespace-nowrap">{c.from} → {c.to}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-table font-medium">{c.topic}</p>
                      <p className="text-label text-muted">Bentuk: {c.form} · Tenggat {c.due} WIT</p>
                    </div>
                    <Pill tone={m.tone} icon={m.icon}>
                      {c.status}
                      {c.status === "Terlambat" && c.late ? ` · ${c.late} mnt` : ""}
                    </Pill>
                    {(c.status === "Terbuka" || c.status === "Terlambat") && (
                      <Button size="sm" icon={Inbox} onClick={() => move(c.id, "Diterima", `${c.from} → ${c.to} diterima kelompok ${c.to}`)}>Terima</Button>
                    )}
                    {c.status === "Diterima" && (
                      <Button size="sm" variant="primary" icon={Check} onClick={() => move(c.id, "Selesai", `${c.from} → ${c.to} selesai`)}>Selesai</Button>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {list.length === 0 && <Empty>Tidak ada permintaan pada filter ini.</Empty>}
        </Card>
      </div>

      <NewCoord
        open={form}
        onClose={() => setForm(false)}
        onSubmit={(c) => {
          const id = `K-${s.coords.length + 1}`;
          dispatch({ type: "addCoord", c: { ...c, id, status: "Terbuka" } });
          toast(`Permintaan ${c.from} → ${c.to} dikirim`, "success");
          setForm(false);
        }}
        defaultDue={hhmm(s.clock + 30 * 60)}
      />
    </>
  );
}

function NewCoord({
  open,
  onClose,
  onSubmit,
  defaultDue,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (c: { from: string; to: string; topic: string; form: string; due: string }) => void;
  defaultDue: string;
}) {
  const [from, setFrom] = useState("D");
  const [to, setTo] = useState("F");
  const [topic, setTopic] = useState("");
  const [kind, setKind] = useState(FORMS[0]);
  const [due, setDue] = useState("");
  const dueVal = due || defaultDue;
  const valid = from !== to && topic.trim().length >= 4 && /^\d{2}\.\d{2}$/.test(dueVal);
  const field = "h-10 rounded-input border border-outline bg-surface px-3 text-table text-ink focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none";

  return (
    <Modal open={open} onClose={onClose} label="Permintaan dukungan baru" width={480}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          onSubmit({ from, to, topic: topic.trim(), form: kind, due: dueVal });
          setTopic("");
          setDue("");
        }}
      >
        <h2 className="font-display text-h2 font-bold">Permintaan dukungan baru</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-label text-muted">
            Dari kelompok
            <Tabs label="Dari" items={G} value={from} onChange={setFrom} size="sm" />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted">
            Ke kelompok
            <Tabs label="Ke" items={G} value={to} onChange={setTo} size="sm" />
          </label>
        </div>
        {from === to && <p className="text-label text-danger">Kelompok asal dan tujuan harus berbeda.</p>}
        <label className="flex flex-col gap-1 text-label text-muted">
          Topik
          <input autoFocus value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="mis. Dukungan genset untuk puskesmas" className={field} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-label text-muted">
            Bentuk
            <select value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
              {FORMS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-label text-muted">
            Tenggat (WIT)
            <input value={dueVal} onChange={(e) => setDue(e.target.value)} placeholder="hh.mm" className={cx(field, "tabular-nums")} inputMode="numeric" />
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" type="submit" disabled={!valid}>Kirim permintaan</Button>
        </div>
      </form>
    </Modal>
  );
}
