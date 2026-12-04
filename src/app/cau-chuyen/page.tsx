import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Về DecoreX — Câu chuyện hoa len thủ công",
  description: "Từ khâu chọn sợi, móc từng cánh hoa đến gói quà tại DecoreX.",
};

const steps = [
  { label: "Chọn sợi", alt: "Cuộn sợi màu kem và tím lilac", image: "step-yarn" },
  { label: "Móc từng cánh", alt: "Cánh hoa móc bằng len tím và kim móc", image: "step-crochet" },
  { label: "Gói quà", alt: "Hộp giấy kraft đính hoa len và buộc dây", image: "step-wrap" },
];

export default function StoryPage() {
  return (
    <article className="decorex-story">
      <section className="decorex-story-hero decorex-scene">
        <div className="decorex-story-copy mx-auto max-w-[1500px] px-6 sm:px-12">
          <h1 className="font-display font-bold italic leading-[0.95]">Chuyện của<br />DecoreX</h1>
          <svg aria-hidden="true" viewBox="0 0 240 45" fill="none" className="mt-2 h-10 w-56 text-[#DDA53E]">
            <path d="M2 37c44-42 91 13 146 1 33-7 31-40 4-32-29 10-5 44 59 20l27-11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <p className="mt-4 max-w-[34ch] text-lg font-medium sm:text-xl">Từ cuộn sợi đến món quà bạn mang đi tặng.</p>
          <Link href="/san-pham" className="mt-7 inline-flex items-center gap-3 rounded-full border border-current px-5 py-2.5 text-base font-semibold hover:bg-white/30">
            Khám phá cửa hàng <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
      <section className="decorex-story-process decorex-scene px-5 py-14 sm:px-12 sm:py-20" aria-labelledby="story-process">
        <h2 id="story-process" className="font-display mb-9 text-center text-5xl font-bold italic sm:text-7xl">Từng mũi móc</h2>
        <ul className="liquid-glass-card mx-auto grid max-w-[1320px] gap-4 p-4 sm:grid-cols-3 sm:p-6">
          {steps.map(({ label, alt, image }) => (
            <li key={image}>
              <figure>
                <img src={`/images/design/${image}.webp`} width={556} height={480} alt={alt} loading="lazy" className="aspect-[1.65] w-full rounded-2xl object-cover" />
                <figcaption className="font-display px-2 py-3 text-center text-2xl font-bold sm:text-3xl">{label}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
