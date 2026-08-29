"use client";

import { createContext, useContext } from "react";
import type { BoundedPointerState } from "@/hooks/useBoundedPointer";

const BoundedPointerContext = createContext<BoundedPointerState | null>(null);

export function BoundedPointerProvider({
  value,
  children,
}: {
  value: BoundedPointerState;
  children: React.ReactNode;
}) {
  return (
    <BoundedPointerContext.Provider value={value}>
      {children}
    </BoundedPointerContext.Provider>
  );
}

export function useBoundedPointerContext(): BoundedPointerState {
  const ctx = useContext(BoundedPointerContext);
  if (!ctx) {
    throw new Error(
      "useBoundedPointerContext must be used within BoundedPointerProvider",
    );
  }
  return ctx;
}
