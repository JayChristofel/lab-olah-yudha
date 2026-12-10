"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { StoreProvider } from "@/lib/store";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </StoreProvider>
  );
}
