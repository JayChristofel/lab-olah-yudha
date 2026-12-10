import type { Metadata } from "next";
import { KelompokView } from "./view";

export const metadata: Metadata = { title: "Kelompok & Sektor" };

export default function KelompokPage() {
  return <KelompokView />;
}
