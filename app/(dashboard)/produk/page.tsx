import type { Metadata } from "next";
import { ProdukView } from "./view";

export const metadata: Metadata = { title: "Produk & Kriteria" };

export default function ProdukPage() {
  return <ProdukView />;
}
