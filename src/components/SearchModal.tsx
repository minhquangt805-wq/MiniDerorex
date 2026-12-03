"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { PRODUCTS, formatVND } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "./ModalDialog";

const HOT_KEYWORDS = [
  "Tulip",
  "Tai thỏ Bunny",
  "Gấu tốt nghiệp",
  "Móc khóa",
  "Chậu hoa mini",
  "Hướng dương",
  "Hoa sáp",
];

export function SearchModal() {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.variants.some((v) => v.name.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <ModalDialog
      open={isSearchOpen}
      onClose={closeSearch}
      ariaLabel="Tìm kiếm trong 240 sản phẩm DecoreX"
      variant="center"
      className="!w-[min(700px,94vw)]"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-[#EAE0D6] pb-4">
          <Search className="h-5 w-5 text-[#7A3B63]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Tìm trong ${PRODUCTS.length} mẫu (tên hoa, mã DX-LND-001, phân loại...)`}
            className="w-full bg-transparent text-base text-[#4A193C] placeholder:text-[#8F7484] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Đóng tìm kiếm"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F2EBF5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Hot keywords */}
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F7484]">
            Tìm kiếm phổ biến tại DecoreX
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {HOT_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setQuery(kw)}
                className="rounded-full border border-[#EAE0D6] bg-[#F4ECE4] px-3 py-1 text-xs text-[#6A495F] transition-colors hover:border-[#7A3B63] hover:text-[#4A193C]"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between text-xs text-[#8F7484]">
            <span>
              {query.trim()
                ? `Tìm thấy ${results.length} sản phẩm khớp`
                : "Gợi ý nổi bật tại DecoreX"}
            </span>
            <Link
              href={`/san-pham${query.trim() ? `?tim=${encodeURIComponent(query.trim())}` : ""}`}
              onClick={closeSearch}
              className="inline-flex items-center gap-1 font-semibold text-[#7A3B63] hover:text-[#4A193C]"
            >
              <span>Xem tất cả ({results.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <p className="rounded-2xl bg-[#F4ECE4] py-8 text-center text-sm text-[#6A495F]">
              Không tìm thấy mẫu nào khớp &ldquo;{query}&rdquo;. Bạn thử tìm
              &ldquo;tulip&rdquo;, &ldquo;móc khóa&rdquo; hoặc ghé{" "}
              <Link
                href="/dat-theo-yeu-cau"
                onClick={closeSearch}
                className="font-semibold text-[#7A3B63] underline"
              >
                Xưởng Tự Mix Bó Hoa
              </Link>{" "}
              nhé!
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {results.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  href={`/san-pham/${item.slug}`}
                  onClick={closeSearch}
                  className="flex items-center gap-3 rounded-xl border border-[#EAE0D6] bg-[#FFFDFB] p-2.5 transition-colors hover:border-[#7A3B63]"
                >
                  {item.image ? (
                    <img
                      src={item.cardImage || item.image}
                      alt={item.name}
                      className="h-14 w-14 shrink-0 rounded-lg bg-[#F4ECE4] object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#F4ECE4] text-[9px] font-semibold text-[#8F7484]">
                      Chưa ảnh
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#4A193C]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#7A3B63]">
                      {formatVND(item.price)}{" "}
                      <span className="font-normal text-[#8F7484]">
                        • {item.variants.length} mẫu
                      </span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
