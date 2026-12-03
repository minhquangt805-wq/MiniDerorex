"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

/**
 * Editorial Full-Bleed Sunlit Crochet Hero
 * Modeled after the warm sunlit lavender-cream studio wall, giant italic deep-plum serif
 * headline ("Gửi nhau một nhành len"), crisp rectangular mulberry CTA button,
 * and hand-drawn curling golden yarn thread sweeping toward the macro crochet poppies.
 */
export function HeroCarousel() {
  return (
    <section
      aria-label="Banner giới thiệu DecoreX — Gửi nhau một nhành len"
      className="relative w-full overflow-hidden border-b border-[#EAE0D6] bg-[#F2E6EE]"
    >
      {/* Full-bleed sunlit macro crochet banner photograph */}
      <div className="relative mx-auto min-h-[370px] w-full max-w-[1440px] sm:min-h-[430px] lg:min-h-[490px]">
        <img
          src="/images/hero/decorex-sunlit-editorial.jpg"
          alt="Bình gốm cắm hoa len móc tay rực rỡ cùng chú ong len dưới ánh nắng chiều"
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover object-[74%_center] sm:object-[68%_center] lg:object-right"
        />

        {/* Soft readable sunlit lavender-ivory veil on narrow screens only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F6ECF2]/92 via-[#F6ECF2]/68 to-transparent sm:from-[#F6ECF2]/78 sm:via-[#F6ECF2]/32 sm:to-transparent lg:from-[#F6ECF2]/40 lg:via-transparent lg:to-transparent"
        />

        {/* Delicate hand-drawn curling golden yarn thread flowing beneath the CTA */}
        <svg
          aria-hidden="true"
          viewBox="0 0 640 160"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-3 left-0 z-10 h-24 w-[62%] max-w-[560px] opacity-90 sm:bottom-5 sm:h-28 lg:bottom-7"
        >
          <path
            d="M-10 132 C 88 86, 170 72, 248 84 C 292 91, 314 70, 296 46 C 280 26, 248 44, 260 72 C 276 108, 378 82, 540 34"
            stroke="#DDA53E"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>

        {/* Left Editorial Typography & Refined Mulberry CTA */}
        <div className="relative z-20 mx-auto flex min-h-[370px] max-w-[1280px] items-center px-5 py-12 sm:min-h-[430px] sm:px-8 lg:min-h-[490px] lg:px-10">
          <div className="max-w-[520px]">
            <h1 className="font-display text-[44px] font-bold italic leading-[1.06] tracking-[-0.015em] text-[#4A193C] sm:text-[58px] lg:text-[72px]">
              Gửi nhau
              <br />
              một nhành len
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-4 sm:mt-8">
              <Link
                href="/san-pham"
                className="group inline-flex items-center gap-3 rounded-[5px] bg-[#4A193C] px-7 py-3.5 text-[14.5px] font-medium tracking-[0.01em] text-[#FBF6F0] shadow-[0_8px_22px_rgba(74,25,60,0.22)] transition-all duration-200 hover:bg-[#36102B] hover:shadow-[0_12px_28px_rgba(74,25,60,0.28)]"
              >
                <span>Xem cửa hàng</span>
                <ArrowRight
                  strokeWidth={1.75}
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/dat-theo-yeu-cau"
                className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#4A193C]/25 bg-[#FBF6F0]/80 px-4 py-3 text-[13.5px] font-semibold text-[#4A193C] backdrop-blur-xs transition-colors hover:border-[#4A193C] hover:bg-[#FFFDFB]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#DDA53E]" />
                <span>Tự mix bó hoa</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
