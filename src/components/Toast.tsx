"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

/**
 * Frosted Liquid-Glass Toast Notification (blur 16px, 22px radius, #5C164E ink)
 */
export function Toast() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="glass-toast fixed bottom-5 right-5 z-50 flex max-w-[min(380px,90vw)] items-center gap-2.5 px-5 py-3 text-xs font-semibold text-[#5C164E]"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5C164E]" />
      <span>{toastMessage}</span>
    </div>
  );
}
