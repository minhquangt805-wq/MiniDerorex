import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Cửa Hàng 240 Mẫu Hoa Len & Quà Tặng — DecoreX",
  description:
    "Khám phá kho 240 mẫu hoa len thủ công & 2.807 phân loại, móc khóa len, hoa tốt nghiệp, chậu hoa để bàn và hộp quà tặng chính hãng tại DecoreX.",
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
