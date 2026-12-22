"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/data/catalog";

export function useProductAvailability(product: Product | null): boolean {
  const productId = product?.id;
  const [status, setStatus] = useState<{ id: string; inStock: boolean }>();

  useEffect(() => {
    if (!productId) return;
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch(`/api/catalog?productId=${encodeURIComponent(productId)}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (controller.signal.aborted) return;
        const update = data.updates?.[0];
        if (update?.id === productId && typeof update.inStock === "boolean") {
          setStatus(update);
        }
      } catch {
        // Keep the last known status. Checkout checks availability on the server.
      }
    };
    void refresh();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [productId]);

  return status && status.id === productId ? status.inStock : Boolean(product?.inStock);
}
