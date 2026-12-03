"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Toast() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-[#36102B] bg-[#4A193C] px-5 py-3 text-xs font-medium text-[#FBF6F0] shadow-xl"
    >
      <CheckCircle2 className="h-4 w-4 text-[#D9A773]" />
      <span>{toastMessage}</span>
    </div>
  );
}
