"use client";

import Image from "next/image";
import { useState, type ImgHTMLAttributes } from "react";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  focus?: number[];
  thumbnail?: boolean;
  zoom?: boolean;
};

// Mark the exact item in a square group photo without altering the source.
export function VariantPhoto({ focus, zoom, thumbnail, className, alt = "", ...props }: Props) {
  const [failed, setFailed] = useState<string>();
  const marked = focus?.length === 2 && focus.every(n => Number.isFinite(n) && n >= 0 && n <= 100);
  const style = marked ? "block h-full w-full object-contain" : className;
  const picture = thumbnail && props.src?.startsWith("/images/") && failed !== props.src
    ? <Image alt={alt} src={props.src} width={36} height={36} className={style}
        onError={() => setFailed(props.src)} />
    : <img {...props} alt={alt} className={style} />;
  if (!marked) return picture;
  return (
    <span className={zoom ? "relative mx-auto block aspect-square w-full max-w-[72dvh]" :
      "relative inline-block overflow-hidden align-middle " + className}>
      {picture}
      <span aria-hidden="true" className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-white ring-2 ring-[#871054]"
        style={{ left: focus[0] + "%", top: focus[1] + "%", width: "18%", borderWidth: thumbnail ? 1 : 2 }} />
    </span>
  );
}

