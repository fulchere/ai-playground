"use client";

import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      theme="dark"
      toastOptions={{
        style: {
          background: "#0d0d0d",
          border: "1px solid #242728",
          color: "#f7f8f8",
        },
      }}
    />
  );
}
