import type { Metadata } from "next";
import { KoordinasiView } from "./view";

export const metadata: Metadata = { title: "Koordinasi" };

export default function KoordinasiPage() {
  return <KoordinasiView />;
}
