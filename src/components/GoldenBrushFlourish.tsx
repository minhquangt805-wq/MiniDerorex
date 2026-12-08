import React from "react";

interface GoldenBrushFlourishProps {
  variant?: "under-left" | "under-center" | "side-left" | "side-right" | "right-tail";
  className?: string;
}

/**
 * Hand-drawn golden brush / curling yarn stroke (#DFAA3B) paired with Playfair Display headings.
 */
export function GoldenBrushFlourish({
  variant = "under-left",
  className = "",
}: GoldenBrushFlourishProps) {
  if (variant === "side-left" || variant === "side-right") {
    return (
      <svg
        viewBox="0 0 210 42"
        fill="none"
        aria-hidden="true"
        className={`h-8 w-[120px] sm:h-9 sm:w-[175px] ${
          variant === "side-right" ? "-scale-x-100" : ""
        } ${className}`}
      >
        <path
          d="M6 31C38 14 78 16 124 27C154 34 192 31 188 18C184 7 166 10 165 20C164 31 186 35 205 29"
          stroke="#DFAA3B"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === "right-tail") {
    return (
      <svg
        viewBox="0 0 265 44"
        fill="none"
        aria-hidden="true"
        className={`h-9 w-[195px] sm:w-[240px] ${className}`}
      >
        <path
          d="M4 33C46 28 84 22 108 16C128 11 118 4 106 11C95 18 112 31 154 24C194 17 228 18 258 31"
          stroke="#DFAA3B"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === "under-center") {
    return (
      <svg
        viewBox="0 0 260 32"
        fill="none"
        aria-hidden="true"
        className={`mx-auto mt-1 h-7 w-[210px] sm:w-[250px] ${className}`}
      >
        <path
          d="M10 22C66 9 112 24 166 18C194 15 212 6 198 4C185 2 182 14 196 19C212 25 232 22 252 16"
          stroke="#DFAA3B"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 250 40"
      fill="none"
      aria-hidden="true"
      className={`mt-0.5 h-8 w-[210px] sm:w-[240px] ${className}`}
    >
      <path
        d="M4 12C54 14 92 31 150 31C182 31 208 26 204 15C201 6 186 8 185 18C184 28 208 33 244 25"
        stroke="#DFAA3B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
