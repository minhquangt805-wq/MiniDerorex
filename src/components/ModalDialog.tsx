"use client";

import React, { useEffect, useRef } from "react";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  variant?: "center" | "drawer-right" | "drawer-left";
  className?: string;
  children: React.ReactNode;
}

/**
 * Accessible native <dialog> styled with DecoreX Liquid-Glass surface
 * (rgba(255,255,255,0.42), blur(18px), 22px radius, bright 1px border).
 */
export function ModalDialog({
  open,
  onClose,
  ariaLabel,
  variant = "center",
  className = "",
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    const supportsClosedBy =
      typeof HTMLDialogElement !== "undefined" &&
      "closedBy" in HTMLDialogElement.prototype;

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const clickedInside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;

      if (!clickedInside) {
        dialog.close();
      }
    };

    if (!supportsClosedBy) {
      dialog.addEventListener("click", handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener("click", handleBackdropClick);
      }
    };
  }, [onClose]);

  const glassSurface =
    "bg-white/55 backdrop-blur-xl text-[#5C164E] shadow-[0_16px_48px_rgba(92,22,78,0.22)]";

  const variantClasses =
    variant === "drawer-right"
      ? `fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(430px,92vw)] max-w-none rounded-l-[22px] border-l border-white/65 p-0 ${glassSurface}`
      : variant === "drawer-left"
        ? `fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(340px,86vw)] max-w-none rounded-r-[22px] border-r border-white/65 p-0 ${glassSurface}`
        : `m-auto w-[min(920px,94vw)] max-h-[90dvh] rounded-[22px] border border-white/65 p-0 overflow-y-auto ${glassSurface}`;

  return (
    <dialog
      ref={dialogRef}
      aria-label={ariaLabel}
      {...({ closedby: "any" } as Record<string, string>)}
      className={`${variantClasses} ${className}`}
    >
      {open ? children : null}
    </dialog>
  );
}
