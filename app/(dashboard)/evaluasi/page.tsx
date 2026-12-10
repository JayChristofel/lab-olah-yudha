import type { Metadata } from "next";
import { EvaluasiView } from "./view";

export const metadata: Metadata = { title: "Evaluasi" };

export default function EvaluasiPage() {
  return <EvaluasiView />;
}
