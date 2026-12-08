"use client";

import React, { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export type BackgroundSceneId =
  | "shop"
  | "keychain"
  | "flowers"
  | "decor"
  | "mix"
  | "cart"
  | "checkout"
  | "auth"
  | "about";

interface BackgroundScene {
  id: BackgroundSceneId;
  src: string;
  veilClass: string;
}

export const BACKGROUND_SCENES: BackgroundScene[] = [
  {
    id: "shop",
    src: "/backgrounds/bg-shop.jpg",
    veilClass:
      "bg-[radial-gradient(ellipse_at_top_left,rgba(255,248,252,0.22),rgba(92,22,78,0.04)_65%,rgba(255,250,253,0.14)_100%)]",
  },
  {
    id: "keychain",
    src: "/backgrounds/bg-keychain.jpg",
    veilClass:
      "bg-[radial-gradient(ellipse_at_center,rgba(255,248,252,0.34),rgba(255,245,250,0.22)_60%,rgba(92,22,78,0.05)_100%)]",
  },
  {
    id: "flowers",
    src: "/backgrounds/bg-flowers.jpg",
    veilClass:
      "bg-[radial-gradient(ellipse_at_top_right,rgba(255,248,252,0.24),rgba(92,22,78,0.04)_65%,rgba(255,250,253,0.12)_100%)]",
  },
  {
    id: "decor",
    src: "/backgrounds/bg-decor.jpg",
    veilClass:
      "bg-[radial-gradient(ellipse_at_center,rgba(255,246,251,0.34),rgba(255,242,248,0.20)_60%,rgba(92,22,78,0.06)_100%)]",
  },
  {
    id: "mix",
    src: "/backgrounds/bg-mix.jpg",
    veilClass:
      "bg-[radial-gradient(ellipse_34%_26%_at_13%_16%,rgba(255,247,251,0.82)_0%,rgba(255,247,251,0.34)_55%,rgba(255,255,255,0.02)_100%)]",
  },
  {
    id: "cart",
    src: "/backgrounds/bg-cart.jpg",
    veilClass:
      "bg-[radial-gradient(ellipse_at_top_left,rgba(255,248,252,0.18),rgba(92,22,78,0.03)_65%,rgba(255,250,253,0.10)_100%)]",
  },
  {
    id: "checkout",
    src: "/backgrounds/bg-checkout.jpg",
    veilClass: "bg-white/5",
  },
  {
    id: "auth",
    src: "/backgrounds/bg-auth.jpg",
    veilClass: "bg-transparent",
  },
  {
    id: "about",
    src: "/backgrounds/bg-about.jpg",
    veilClass:
      "bg-[radial-gradient(ellipse_at_top_left,rgba(255,248,252,0.20),rgba(92,22,78,0.04)_65%,rgba(255,250,253,0.12)_100%)]",
  },
];

export function resolveBackgroundScene(
  pathname: string,
  categoryParam: string | null = null
): BackgroundSceneId {
  if (
    pathname.startsWith("/tu-mix-hoa") ||
    pathname.startsWith("/dat-theo-yeu-cau")
  ) {
    return "mix";
  }
  if (pathname.startsWith("/gio-hang")) {
    return "cart";
  }
  if (
    pathname.startsWith("/thanh-toan") ||
    pathname.startsWith("/dat-hang")
  ) {
    return "checkout";
  }
  if (
    pathname.startsWith("/dang-nhap") ||
    pathname.startsWith("/dang-ky")
  ) {
    return "auth";
  }
  if (pathname.startsWith("/san-pham")) {
    const cat = (categoryParam || "").trim().toLowerCase();
    if (cat === "key" || cat === "moc-khoa") {
      return "keychain";
    }
    if (
      cat === "bouquet" ||
      cat === "hoa-len" ||
      cat === "grad" ||
      cat === "otherflower"
    ) {
      return "flowers";
    }
    if (
      cat === "mini" ||
      cat === "do-trang-tri" ||
      cat === "plush" ||
      cat === "gifts"
    ) {
      return "decor";
    }
    return "shop";
  }
  return "about";
}

function DynamicBackgroundCanvas({
  activeSceneId,
}: {
  activeSceneId: BackgroundSceneId;
}) {
  const [preloadedIds, setPreloadedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    const images: HTMLImageElement[] = [];

    BACKGROUND_SCENES.forEach((scene) => {
      const img = new window.Image();
      img.decoding = "async";
      const markReady = () => {
        if (cancelled) return;
        setPreloadedIds((prev) =>
          prev[scene.id] ? prev : { ...prev, [scene.id]: true }
        );
      };
      img.onload = markReady;
      img.onerror = markReady;
      img.src = scene.src;
      if (img.complete) {
        markReady();
      }
      images.push(img);
    });

    return () => {
      cancelled = true;
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-dynamic-background={activeSceneId}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#E7D4DC]"
    >
      {BACKGROUND_SCENES.map((scene) => {
        const isActive = scene.id === activeSceneId;
        const shouldPaint = isActive || Boolean(preloadedIds[scene.id]);
        return (
          <div
            key={scene.id}
            data-bg-scene={scene.id}
            data-bg-src={scene.src}
            data-bg-active={isActive ? "true" : "false"}
            style={
              shouldPaint
                ? { backgroundImage: `url('${scene.src}')` }
                : undefined
            }
            className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-500 ease-in-out motion-reduce:transition-none will-change-[opacity] ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className={`absolute inset-0 ${scene.veilClass}`} />
          </div>
        );
      })}
    </div>
  );
}

function DynamicBackgroundInner() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const activeCat =
    searchParams.get("danh-muc") || searchParams.get("category");
  const activeSceneId = resolveBackgroundScene(pathname, activeCat);

  return <DynamicBackgroundCanvas activeSceneId={activeSceneId} />;
}

function DynamicBackgroundFallback() {
  const pathname = usePathname() || "/";
  const activeSceneId = resolveBackgroundScene(pathname, null);
  return <DynamicBackgroundCanvas activeSceneId={activeSceneId} />;
}

/**
 * Full-viewport fixed dynamic scenic backdrop rendered behind every route.
 * Tracks both pathname and `?danh-muc=` / `?category=` inside a Suspense boundary,
 * preloads all scenic images, and cross-fades smoothly via `transition-opacity duration-500`.
 */
export function DynamicBackground() {
  return (
    <Suspense fallback={<DynamicBackgroundFallback />}>
      <DynamicBackgroundInner />
    </Suspense>
  );
}
