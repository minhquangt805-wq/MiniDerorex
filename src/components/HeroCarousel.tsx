"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { VISIBLE_PRODUCTS } from "@/data/catalog";
import { GoldenBrushFlourish } from "./GoldenBrushFlourish";

/**
 * Floating Liquid-Glass Editorial Hero over the Fixed Sunlit Wood & Lilac Linen Backdrop.
 */
export function HeroCarousel() {
  return (
    <section
      aria-label="Banner giới thiệu DecoreX — Gửi nhau một nhành len"
      className="mx-auto max-w-[1320px] px-4 pt-[86px] sm:px-6 lg:px-8"
    >
      <div className="glass-card relative overflow-hidden p-4 sm:p-5 lg:p-6">
        <div className="relative overflow-hidden rounded-[16px] border border-white/60 min-h-[340px] sm:min-h-[410px] lg:min-h-[460px]">
          <img
            src="/images/hero/decorex-sunlit-editorial.webp"
            srcSet="/images/hero/decorex-sunlit-editorial-mobile.webp 768w, /images/hero/decorex-sunlit-editorial.webp 1376w"
            sizes="(max-width: 767px) 100vw, min(100vw, 1200px)"
            alt="Bình gốm cắm hoa len móc tay rực rỡ cùng chú ong len dưới ánh nắng chiều"
            width={1376}
            height={768}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[74%_center] sm:object-[68%_center] lg:object-right"
          />

          {/* Soft readable sunlit lavender-glass gradient on left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/78 via-white/38 to-transparent sm:from-white/62 sm:via-white/24 sm:to-transparent"
          />

          {/* Left Glass Editorial Copy */}
          <div className="relative z-10 flex min-h-[340px] items-center p-6 sm:min-h-[410px] sm:p-10 lg:min-h-[460px] lg:p-12">
            <div className="glass-card max-w-[470px] p-6 sm:p-8">
              <h1 className="font-display text-[40px] font-bold italic leading-[1.04] tracking-[-0.015em] text-[#5C164E] sm:text-[54px] lg:text-[62px]">
                Gửi nhau
                <br />
                một nhành len
              </h1>

              <GoldenBrushFlourish variant="under-left" className="mt-2 w-[235px]" />

              <p className="mt-2.5 text-sm leading-relaxed text-[#5C164E]/90 sm:text-[15px]">
                {VISIBLE_PRODUCTS.length} mẫu hoa len thủ công, móc khóa len và Xưởng Tự Mix Bó Hoa
                nở mãi không tàn.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/san-pham"
                  className="btn-plum-solid group inline-flex items-center gap-2.5 px-6 py-3 text-[14.5px] font-semibold"
                >
                  <span>Xem cửa hàng</span>
                  <ArrowRight
                    strokeWidth={1.8}
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/tu-mix-hoa"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/75 bg-white/45 px-5 py-3 text-[14px] font-semibold text-[#5C164E] backdrop-blur-md transition-colors hover:bg-white/75"
                >
                  <Sparkles className="h-4 w-4 text-[#DFAA3B]" />
                  <span>Tự mix bó hoa</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
