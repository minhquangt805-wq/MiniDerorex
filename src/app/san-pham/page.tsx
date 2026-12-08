import React, { Suspense } from "react";
import type { Metadata } from "next";
import { TOTAL_VARIANTS, VISIBLE_PRODUCTS } from "@/data/catalog";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: `Cửa Hàng ${VISIBLE_PRODUCTS.length} Mẫu Hoa Len & Quà Tặng — DecoreX`,
  description: `Khám phá ${VISIBLE_PRODUCTS.length} mẫu hoa len thủ công & ${TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại, móc khóa len, hoa tốt nghiệp, chậu hoa để bàn, hộp quà tặng và nguyên liệu DIY tại DecoreX.`,
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1240px] px-4 py-16 text-center text-sm text-[#8F7484]">
          Đang tải cửa hàng hoa len...
        </div>
      }
    >
      <ShopCatalogClient />
    </Suspense>
  );
}
