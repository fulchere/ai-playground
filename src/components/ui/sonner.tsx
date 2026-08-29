"use client";

import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      theme="dark"
      toastOptions={{
        style: {
          background: "#1a0800",
          border: "1px solid #5c3a20",
          color: "#fffbf5",
        },
      }}
    />
  );
}
