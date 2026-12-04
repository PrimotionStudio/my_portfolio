"use client";

import { Toaster } from "react-hot-toast";

/** Toast host; lives in a client file so the root layout can stay a server component. */
export function Toasts() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        className:
          "!rounded-none !border-2 !border-foreground !text-base !font-medium !shadow-none",
      }}
    />
  );
}
