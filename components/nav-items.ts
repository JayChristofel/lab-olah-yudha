import {
  ArrowLeftRight,
  Award,
  CalendarDays,
  ClipboardCheck,
  FileCheck,
  GitBranch,
  HeartHandshake,
  LayoutDashboard,
  Monitor,
  PencilLine,
  Star,
  Users,
} from "lucide-react";

export const navGroups = [
  {
    caption: "Situasi",
    items: [
      { href: "/ringkasan", label: "Ringkasan", icon: LayoutDashboard },
      { href: "/skenario", label: "Skenario & Inject", icon: GitBranch },
      { href: "/kelompok", label: "Kelompok & Sektor", icon: Users },
    ],
  },
  {
    caption: "Hasil",
    items: [
      { href: "/keputusan", label: "Keputusan", icon: ClipboardCheck },
      { href: "/koordinasi", label: "Koordinasi", icon: ArrowLeftRight },
      { href: "/dampak", label: "Dampak Masyarakat", icon: HeartHandshake },
    ],
  },
  {
    caption: "Mutu",
    items: [
      { href: "/evaluasi", label: "Evaluasi", icon: Award },
      { href: "/jadwal", label: "Jadwal & Persiapan", icon: CalendarDays },
      { href: "/produk", label: "Produk & Kriteria", icon: FileCheck },
    ],
  },
  {
    caption: "Panel",
    items: [
      { href: "/operator", label: "Operator", icon: PencilLine },
      { href: "/evaluator", label: "Penilaian", icon: Star },
      { href: "/layar", label: "Layar Penuh", icon: Monitor },
    ],
  },
] as const;
