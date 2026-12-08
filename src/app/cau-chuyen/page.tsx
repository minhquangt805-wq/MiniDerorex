import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
import { VISIBLE_PRODUCTS } from "@/data/catalog";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

export const metadata: Metadata = {
  title: "Về DecoreX — Câu Chuyện Hoa Len Thủ Công",
  description: `Hành trình tạo nên ${VISIBLE_PRODUCTS.length} mẫu hoa len và quà tặng thủ công từ sợi Milk Cotton mềm mại tại DecoreX.`,
};

const STEPS = [
  {
    num: "01",
    title: "Tuyển chọn sợi Milk Cotton",
    desc: "Chỉ chọn những lô sợi cotton mềm mịn, không xù lông, bảng màu kem – be – hồng đất dịu mắt để từng cánh hoa lên dáng tự nhiên nhất.",
  },
  {
    num: "02",
    title: "Đan móc từng cánh hoa bằng tay",
    desc: "Mỗi bông tulip hay hoa hồng xoắn cần từ 400 đến 700 mũi móc đều tay, luồn kẽm định hình khéo léo để bạn có thể uốn nhẹ độ nở của cánh hoa.",
  },
  {
    num: "03",
    title: "Gói giấy Kraft & viết thiệp tay",
    desc: "Tiệm luôn gói nhiều lớp giấy mỹ thuật mộc mạc, thắt nơ lụa và nắn nót chép tay lời chúc của bạn trước khi đóng hộp chống sốc giao đi.",
  },
];

export default function StoryPage() {
  return (
    <div className="mx-auto max-w-[1140px] px-4 pt-[92px] pb-12 sm:px-6">
      <div className="glass-card px-6 py-8 text-center sm:px-10 sm:py-10">
        <span className="liquid-glass-nav-pill inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-[#5C164E]">
          <Sparkles className="h-3.5 w-3.5 text-[#DFAA3B]" />
          <span>Về DecoreX</span>
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold italic text-[#5C164E] sm:text-5xl">
          Giữ Lại Mùa Hoa Nở Mãi Trong Từng Mũi Sợi
        </h1>
        <GoldenBrushFlourish variant="under-center" />
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#5C164E]/88">
          DecoreX ra đời từ tình yêu dành cho những món quà thủ công không phai
          tàn — quy tụ {VISIBLE_PRODUCTS.length} mẫu hoa len tinh tế cùng Xưởng Tự Mix Bó Hoa Thật
          cho người dùng Việt.
        </p>
      </div>

      <div className="glass-card mt-7 overflow-hidden p-3">
        <div className="overflow-hidden rounded-[16px] border border-white/65">
          <img
            src="/images/story-craft.jpg"
            alt="Quy trình đan móc hoa len thủ công tại DecoreX"
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {STEPS.map((st) => (
          <div
            key={st.num}
            className="glass-card glass-hover-lift p-6 text-[#5C164E]"
          >
            <span className="font-display text-4xl font-bold italic text-[#DFAA3B]">
              {st.num}
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#5C164E]">
              {st.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5C164E]/85">
              {st.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="glass-card mt-8 p-8 text-center text-[#5C164E] sm:p-11">
        <Heart className="mx-auto h-7 w-7 text-[#5C164E]" />
        <h2 className="font-display mt-3 text-3xl font-bold italic text-[#5C164E]">
          Cảm ơn bạn đã chọn món quà thủ công đầy kiên nhẫn
        </h2>
        <GoldenBrushFlourish variant="under-center" />
        <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#5C164E]/85">
          Mỗi đơn hàng tại DecoreX đều góp phần nuôi dưỡng công việc đan móc tỉ
          mỉ của những người thợ thủ công Việt Nam.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/san-pham"
            className="btn-plum-solid inline-flex items-center gap-2 px-7 py-3 text-xs font-semibold"
          >
            <span>Ghé xem cửa hàng</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/tu-mix-hoa"
            className="rounded-xl border border-white/75 bg-white/40 px-6 py-3 text-xs font-semibold text-[#5C164E] hover:bg-white/65"
          >
            Tự mix bó hoa riêng
          </Link>
        </div>
      </div>
    </div>
  );
}
