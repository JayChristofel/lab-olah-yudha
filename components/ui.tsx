import type { ComponentProps, ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  OctagonAlert,
  type LucideIcon,
} from "lucide-react";
import type { ProvinceState } from "@/lib/mock";
import { phases } from "@/lib/mock";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ───────── Kartu ───────── */

export function Card({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cx("card flex min-w-0 flex-col gap-3 p-4 sm:p-5", className)}>
      {(title || action) && (
        <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2">
          {title && <h2 className="font-display text-h3 font-bold text-ink">{title}</h2>}
          {action}
        </header>
      )}
      <div className={cx("flex min-h-0 flex-1 flex-col gap-3", bodyClassName)}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 px-1">
      <div>
        <h1 className="font-display text-h1 font-bold text-ink">{title}</h1>
        {subtitle && <p className="text-table text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/* ───────── Pill / badge ───────── */

export type Tone = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "eval";

const toneClass: Record<Tone, string> = {
  neutral: "bg-nested text-muted",
  primary: "bg-primary-soft text-on-primary-soft",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  eval: "bg-eval-soft text-eval",
};

export function Pill({
  tone = "neutral",
  icon: Icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-label font-medium",
        toneClass[tone],
        className,
      )}
    >
      {Icon && <Icon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />}
      {children}
    </span>
  );
}

export function IdChip({ children }: { children: ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-sm bg-nested px-2 py-0.5 font-mono text-label font-medium text-ink">
      {children}
    </span>
  );
}

export function GroupChip({ id, active }: { id: string; active?: boolean }) {
  return (
    <span
      className={cx(
        "inline-flex size-6 items-center justify-center rounded-full text-label font-semibold",
        active ? "bg-primary text-on-primary" : "bg-primary-soft text-on-primary-soft",
      )}
    >
      {id}
    </span>
  );
}

/* Status selalu ikon + teks; peta memakai pola (lihat PatternDefsInline) */
export const provinceMeta: Record<ProvinceState, { label: string; tone: Tone; icon: LucideIcon; fill: string; stroke: string }> = {
  NORMAL: { label: "Normal", tone: "success", icon: CheckCircle2, fill: "var(--success-soft)", stroke: "var(--success)" },
  TERTEKAN: { label: "Tertekan", tone: "warning", icon: AlertTriangle, fill: "url(#pat-tertekan)", stroke: "var(--warning)" },
  KRITIS: { label: "Kritis", tone: "danger", icon: OctagonAlert, fill: "url(#pat-kritis)", stroke: "var(--danger)" },
  TANPA_DATA: { label: "Tanpa data", tone: "neutral", icon: CircleDashed, fill: "url(#pat-kosong)", stroke: "var(--outline)" },
};

export function ProvinceStatePill({ state }: { state: ProvinceState }) {
  const m = provinceMeta[state];
  return (
    <Pill tone={m.tone} icon={m.icon}>
      {m.label}
    </Pill>
  );
}

/* ───────── Tombol ───────── */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "eval";
const btnClass: Record<BtnVariant, string> = {
  primary: "bg-primary text-on-primary hover:opacity-95",
  secondary: "bg-nested text-ink hover:bg-primary-soft",
  ghost: "text-muted hover:bg-nested hover:text-ink",
  danger: "bg-danger text-white hover:opacity-95",
  eval: "bg-eval text-white hover:opacity-95",
};

export function Button({
  variant = "secondary",
  size = "md",
  icon: Icon,
  children,
  className,
  ...rest
}: ComponentProps<"button"> & { variant?: BtnVariant; size?: "sm" | "md"; icon?: LucideIcon }) {
  return (
    <button
      type="button"
      className={cx(
        "focus-ring press inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-button text-label font-semibold transition-colors duration-[120ms] disabled:cursor-not-allowed disabled:opacity-50",
        size === "md" ? "min-h-11 px-4" : "min-h-8 px-3 pointer-coarse:min-h-11",
        btnClass[variant],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon className="size-4" strokeWidth={1.75} aria-hidden />}
      {children}
    </button>
  );
}

/* ───────── Angka & grafik kecil ───────── */

export const toneText: Record<Tone, string> = {
  neutral: "text-muted",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
  eval: "text-eval",
};

export function StatTile({
  label,
  value,
  delta,
  deltaTone = "success",
  foot,
  footTone,
  fresh,
  stale,
  className,
}: {
  label: string;
  value: ReactNode;
  delta?: string;
  deltaTone?: Tone;
  foot?: ReactNode;
  footTone?: Tone;
  fresh?: string;
  stale?: string;
  className?: string;
}) {
  return (
    <article
      className={cx(
        "card flex flex-col justify-between gap-1 p-4",
        stale && "ring-1 ring-warning",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-label text-muted">{label}</span>
        {fresh && !stale && (
          <span className="inline-flex shrink-0 items-center gap-1 text-tiny whitespace-nowrap text-success">
            <span className="size-1.5 rounded-full bg-success" />
            {fresh}
          </span>
        )}
        {stale && <Pill tone="warning">{stale}</Pill>}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="font-display text-h1 font-bold text-ink">{value}</span>
        {delta && <Pill tone={deltaTone}>{delta}</Pill>}
      </div>
      {foot && (
        <span className={cx("text-label", footTone ? toneText[footTone] : "text-muted")}>
          {foot}
        </span>
      )}
    </article>
  );
}

export function Bar({ value, max = 100, tone = "primary", className }: { value: number; max?: number; tone?: Tone; className?: string }) {
  const color: Record<Tone, string> = {
    neutral: "bg-outline",
    primary: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
    info: "bg-info",
    eval: "bg-eval",
  };
  return (
    <div className={cx("h-1.5 overflow-hidden rounded-full bg-nested", className)}>
      <div className={cx("bar-fill h-full rounded-full", color[tone])} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

export function Ring({ value, size = 28, stroke = 3.5, label = true }: { value: number; size?: number; stroke?: number; label?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const tone = value >= 80 ? "var(--success)" : value >= 60 ? "var(--primary)" : "var(--warning)";
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--nested)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(value / 100) * c} ${c}`}
          className="ring-arc"
          style={{ ["--len" as string]: (value / 100) * c }}
        />
      </svg>
      {label && <span className="text-label font-medium text-ink">{value}%</span>}
    </span>
  );
}

/** Gauge 270° dengan pita Terkendali / Waspada / Kritis */
export function IndexGauge({ value, band, size = 150 }: { value: number; band: string; size?: number }) {
  const cx0 = 70, cy0 = 70, r = 54;
  const start = 135; // derajat, 0 = kanan, searah jarum jam
  const sweep = 270;
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return [cx0 + r * Math.cos(a), cy0 + r * Math.sin(a)];
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = pt(start + (from / 100) * sweep);
    const [x2, y2] = pt(start + (to / 100) * sweep);
    const large = ((to - from) / 100) * sweep > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };
  const tone = value >= 70 ? "var(--danger)" : value >= 40 ? "var(--warning)" : "var(--success)";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size * 0.9 }}>
      <svg viewBox="0 0 140 126" className="size-full" role="img" aria-label={`Indeks ${value}, ${band}`}>
        <path d={arc(0, 39)} fill="none" stroke="var(--success-soft)" strokeWidth="12" strokeLinecap="round" />
        <path d={arc(40, 69)} fill="none" stroke="var(--warning-soft)" strokeWidth="12" />
        <path d={arc(70, 100)} fill="none" stroke="var(--danger-soft)" strokeWidth="12" strokeLinecap="round" />
        <path d={arc(0, Math.max(0.5, value))} fill="none" stroke={tone} strokeWidth="12" strokeLinecap="round" pathLength={100} strokeDasharray="100 100" className="ring-arc" style={{ ["--len" as string]: 100 }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
        <span className="font-display leading-none font-bold text-ink" style={{ fontSize: size * 0.24 }}>{value}</span>
        <span className="mt-1 font-semibold" style={{ color: tone, fontSize: Math.max(12, size * 0.085) }}>
          {band}
        </span>
      </div>
    </div>
  );
}

export function PhaseStepper({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cx("flex items-center gap-1 rounded-full bg-nested p-1 text-label font-medium", compact ? "flex-nowrap" : "flex-wrap")}>
      {phases.map((p) => (
        <span
          key={p.short}
          className={cx(
            "rounded-full px-2.5 py-0.5 whitespace-nowrap",
            p.state === "done" && "text-success",
            p.state === "active" && "bg-primary text-on-primary",
            p.state === "todo" && "text-muted",
          )}
        >
          {compact ? p.short : p.long}
          {!compact && p.state === "done" && " ✓"}
          {!compact && "window" in p && ` ● ${p.window}`}
        </span>
      ))}
    </div>
  );
}

/* ───────── Peta enam provinsi (skematik, tanpa marker) ───────── */

const shapes: Record<string, { x: number; y: number; w: number; h: number; lx: number; ly: number; anchor: "start" | "end"; px: number; py: number }> = {
  pbd: { x: 170, y: 38, w: 84, h: 58, px: 170, py: 54, lx: 122, ly: 46, anchor: "end" },
  pb: { x: 244, y: 64, w: 88, h: 62, px: 244, py: 108, lx: 182, ly: 132, anchor: "end" },
  pt: { x: 336, y: 76, w: 96, h: 64, px: 360, py: 140, lx: 304, ly: 180, anchor: "end" },
  p: { x: 424, y: 42, w: 112, h: 58, px: 536, py: 62, lx: 588, ly: 52, anchor: "start" },
  pp: { x: 438, y: 96, w: 102, h: 54, px: 540, py: 120, lx: 594, ly: 120, anchor: "start" },
  ps: { x: 410, y: 144, w: 116, h: 58, px: 526, py: 176, lx: 588, ly: 186, anchor: "start" },
};

export function ProvinceMap({
  data,
  scale = 1,
  showLabels = true,
}: {
  data: { id: string; name: string; state: ProvinceState }[];
  scale?: number;
  showLabels?: boolean;
}) {
  return (
    <svg viewBox={`${-80 - 130 * (scale - 1)} 0 ${860 + 260 * (scale - 1)} 220`} className="w-full" role="img" aria-label="Peta skematik enam provinsi">
      <PatternDefsInline />
      {data.map((p) => {
        const s = shapes[p.id];
        const m = provinceMeta[p.state];
        return (
          <g key={p.id}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="18" fill={m.fill} stroke={m.stroke} strokeWidth="1.5" />
            {showLabels && (
              <>
                <line
                  x1={s.px}
                  y1={s.py}
                  x2={s.anchor === "end" ? s.lx + 6 : s.lx - 6}
                  y2={s.ly - 4}
                  stroke="var(--outline)"
                  strokeWidth="1"
                />
                <text
                  x={s.lx}
                  y={s.ly}
                  textAnchor={s.anchor}
                  fontSize={12 * scale}
                  fill="var(--ink)"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  {p.name} · <tspan fill={m.stroke} fontWeight="600">{m.label}</tspan>
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function PatternDefsInline() {
  return (
    <defs>
      <pattern id="pat-kritis" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="var(--danger-soft)" />
        <path d="M0 0L8 8M8 0L0 8" stroke="var(--danger)" strokeWidth="1" strokeOpacity="0.5" />
      </pattern>
      <pattern id="pat-tertekan" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
        <rect width="7" height="7" fill="var(--warning-soft)" />
        <line x1="0" y1="0" x2="0" y2="7" stroke="var(--warning)" strokeWidth="1.5" strokeOpacity="0.5" />
      </pattern>
      <pattern id="pat-kosong" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="var(--nested)" />
        <circle cx="4" cy="4" r="1" fill="var(--outline)" fillOpacity="0.6" />
      </pattern>
    </defs>
  );
}

export function MapLegend({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-3 text-muted", className ?? "text-label")}>
      <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-[3px] border border-success bg-success-soft" /> Normal</span>
      <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-[3px] border border-warning bg-warning-soft" /> Tertekan</span>
      <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-[3px] border border-danger bg-danger-soft" /> Kritis</span>
    </span>
  );
}

/* ───────── Tabel ───────── */

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th scope="col" className={cx("px-3 py-2.5 text-left text-label font-medium text-muted", className)}>{children}</th>;
}
export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cx("px-3 py-3 text-table text-ink", className)}>{children}</td>;
}

export function Segmented({ items, active, tone = "primary" }: { items: readonly string[]; active: string; tone?: "primary" | "eval" }) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-full bg-nested p-1 text-label font-medium">
      {items.map((it) => (
        <span
          key={it}
          className={cx(
            "rounded-full px-3 py-1 whitespace-nowrap",
            it === active ? (tone === "eval" ? "bg-eval text-white" : "bg-primary text-on-primary") : "text-muted",
          )}
        >
          {it}
        </span>
      ))}
    </div>
  );
}
