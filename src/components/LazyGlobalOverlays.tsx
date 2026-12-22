"use client";

import dynamic from "next/dynamic";
import { useStore } from "@/context/StoreContext";

const CartDrawer = dynamic(
  () => import("./CartDrawer").then((module) => module.CartDrawer),
  { ssr: false }
);
const QuickViewModal = dynamic(
  () => import("./QuickViewModal").then((module) => module.QuickViewModal),
  { ssr: false }
);
const SearchModal = dynamic(
  () => import("./SearchModal").then((module) => module.SearchModal),
  { ssr: false }
);

export function LazyGlobalOverlays() {
  const { isCartOpen, isSearchOpen, quickViewProduct } = useStore();

  return (
    <>
      {isCartOpen ? <CartDrawer /> : null}
      {quickViewProduct ? <QuickViewModal /> : null}
      {isSearchOpen ? <SearchModal /> : null}
    </>
  );
}
