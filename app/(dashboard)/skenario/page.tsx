import type { Metadata } from "next";
import { Suspense } from "react";
import { SkenarioView } from "./view";

export const metadata: Metadata = { title: "Skenario & Inject" };

export default function SkenarioPage() {
  return (
    <Suspense fallback={<div className="skeleton h-[60vh] rounded-card" aria-label="Memuat skenario" />}>
      <SkenarioView />
    </Suspense>
  );
}
