import type { Metadata } from "next";
import { MasukView } from "./view";

export const metadata: Metadata = { title: "Masuk" };

export default function MasukPage() {
  return <MasukView />;
}
