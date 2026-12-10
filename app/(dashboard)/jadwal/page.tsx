import type { Metadata } from "next";
import { JadwalView } from "./view";

export const metadata: Metadata = { title: "Jadwal & Persiapan" };

export default function JadwalPage() {
  return <JadwalView />;
}
