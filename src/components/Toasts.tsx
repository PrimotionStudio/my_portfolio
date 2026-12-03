"use client";

import { Toaster } from "react-hot-toast";

/** Toast host; lives in a client file so the root layout can stay a server component. */
export function Toasts() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{ className: "!text-base !font-medium" }}
    />
  );
}
