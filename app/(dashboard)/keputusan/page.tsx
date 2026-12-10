import type { Metadata } from "next";
import { Suspense } from "react";
import { KeputusanView } from "./view";

export const metadata: Metadata = { title: "Keputusan" };

export default function KeputusanPage() {
  return (
    <Suspense fallback={<div className="skeleton h-[60vh] rounded-card" aria-label="Memuat keputusan" />}>
      <KeputusanView />
    </Suspense>
  );
}
