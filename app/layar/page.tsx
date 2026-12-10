import type { Metadata } from "next";
import { LayarView } from "./view";

export const metadata: Metadata = { title: "Layar penuh" };

// Mode layar besar: tema gelap, huruf ×1,75, tanpa sidebar & hover. Nilai tetap tertutup.
export default function LayarPage() {
  return <LayarView />;
}
