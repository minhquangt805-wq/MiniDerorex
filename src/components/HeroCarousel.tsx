import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroCarousel() {
  return (
    <section className="decorex-home-hero relative" aria-labelledby="home-hero-title">
      <div className="decorex-home-copy relative z-10">
        <h1 id="home-hero-title" className="font-display font-bold italic text-[#4B0E36]">
          Gửi nhau
          <span className="block">một nhành len</span>
        </h1>

        <Link
          href="/san-pham"
          className="btn-plum-solid group mt-6 inline-flex items-center gap-4 px-6 py-2.5 font-display text-xl font-semibold lg:mt-8 lg:px-8 lg:text-[26px]"
        >
          Xem cửa hàng
          <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 735 96"
        fill="none"
        preserveAspectRatio="none"
        className="decorex-home-thread pointer-events-none absolute bottom-0 left-0"
      >
        <path
          d="M-10 95C108-2 223 40 317 56C406 72 471 75 527 41C575 12 532-4 501 17C466 42 517 74 572 52C628 29 662 4 734 5"
          pathLength="1"
          stroke="#D99208"
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </section>
  );
}
