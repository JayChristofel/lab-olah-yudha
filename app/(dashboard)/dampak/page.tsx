import type { Metadata } from "next";
import { DampakView } from "./view";

export const metadata: Metadata = { title: "Dampak Masyarakat" };

export default function DampakPage() {
  return <DampakView />;
}
