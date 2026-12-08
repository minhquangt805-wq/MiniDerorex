"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { VISIBLE_PRODUCTS, formatVND } from "@/data/catalog";
import {
  FALLBACK_STUDIO_IMAGE,
  getProductImagePriority,
} from "@/lib/productImages";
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
    const sorted = [...VISIBLE_PRODUCTS].sort(
      (a, b) =>
        getProductImagePriority(b) - getProductImagePriority(a) ||
        b.soldCount - a.soldCount
    );
    if (!q) return sorted.slice(0, 6);
    return sorted.filter(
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
      ariaLabel={`Tìm kiếm trong ${VISIBLE_PRODUCTS.length} sản phẩm DecoreX`}
      variant="center"
      className="!w-[min(700px,94vw)]"
    >
      <div className="p-5 text-[#5C164E] sm:p-6">
        <div className="flex items-center gap-3 border-b border-white/60 pb-4">
          <Search className="h-5 w-5 text-[#5C164E]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Tìm trong ${VISIBLE_PRODUCTS.length} mẫu (tên hoa, mã DX-LND-001, phân loại...)`}
            className="w-full bg-transparent text-base text-[#5C164E] placeholder:text-[#5C164E]/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Đóng tìm kiếm"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/45"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C164E]/75">
            Tìm kiếm phổ biến tại DecoreX
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {HOT_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setQuery(kw)}
                className="rounded-full border border-white/65 bg-white/35 px-3 py-1 text-xs font-medium text-[#5C164E] hover:bg-white/65"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between text-xs text-[#5C164E]/80">
            <span>
              {query.trim()
                ? `Tìm thấy ${results.length} sản phẩm khớp`
                : "Gợi ý nổi bật tại DecoreX"}
            </span>
            <Link
              href={`/san-pham${query.trim() ? `?tim=${encodeURIComponent(query.trim())}` : ""}`}
              onClick={closeSearch}
              className="inline-flex items-center gap-1 font-semibold text-[#5C164E] hover:underline"
            >
              <span>Xem tất cả ({results.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <p className="liquid-glass-subcard py-8 text-center text-sm text-[#5C164E]">
              Không tìm thấy mẫu nào khớp &ldquo;{query}&rdquo;. Bạn thử tìm
              &ldquo;tulip&rdquo;, &ldquo;móc khóa&rdquo; hoặc ghé{" "}
              <Link
                href="/tu-mix-hoa"
                onClick={closeSearch}
                className="font-bold underline"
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
                  className="liquid-glass-subcard flex items-center gap-3 p-2.5 transition-colors hover:bg-white/55"
                >
                  <img
                    src={item.cardImage || item.image || FALLBACK_STUDIO_IMAGE}
                    alt={item.name}
                    onError={(e) => {
                      if (e.currentTarget.src !== FALLBACK_STUDIO_IMAGE) {
                        e.currentTarget.src = FALLBACK_STUDIO_IMAGE;
                      }
                    }}
                    className="h-14 w-14 shrink-0 rounded-xl border border-white/70 bg-white/45 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display truncate text-sm font-bold text-[#5C164E]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#5C164E]">
                      {formatVND(item.price)}{" "}
                      <span className="font-normal text-[#5C164E]/75">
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
