import type { Metadata } from "next";
import { EvaluatorView } from "./view";

export const metadata: Metadata = { title: "Penilaian" };

export default function EvaluatorPage() {
  return <EvaluatorView />;
}
