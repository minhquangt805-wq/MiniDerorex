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
 * Accessible native <dialog> using showModal(), closedby="any" for light-dismiss,
 * Safari bounding-box click-outside fallback, and pure CSS overscroll containment.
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

    // Fallback for browsers without closedby support (e.g. Safari)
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

  const variantClasses =
    variant === "drawer-right"
      ? "fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(430px,92vw)] max-w-none rounded-none border-l border-[#E4DACE] bg-[#FAF7F2] p-0 shadow-2xl"
      : variant === "drawer-left"
        ? "fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(340px,86vw)] max-w-none rounded-none border-r border-[#E4DACE] bg-[#FAF7F2] p-0 shadow-2xl"
        : "m-auto w-[min(920px,94vw)] max-h-[90dvh] rounded-2xl border border-[#E4DACE] bg-[#FAF7F2] p-0 shadow-2xl overflow-y-auto";

  return (
    <dialog
      ref={dialogRef}
      aria-label={ariaLabel}
      {...({ closedby: "any" } as Record<string, string>)}
      className={`${variantClasses} text-[#2C241E] ${className}`}
    >
      {open ? children : null}
    </dialog>
  );
}
