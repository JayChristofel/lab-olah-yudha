import type { Metadata } from "next";
import { RingkasanView } from "./view";

export const metadata: Metadata = { title: "Ringkasan" };

export default function RingkasanPage() {
  return <RingkasanView />;
}
