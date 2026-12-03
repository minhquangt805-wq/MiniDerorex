import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Heart, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Về DecoreX — Câu Chuyện Hoa Len Thủ Công",
  description:
    "Hành trình tạo nên 240 mẫu hoa len và quà tặng thủ công từ sợi Milk Cotton mềm mại tại DecoreX.",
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
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2EBF5] px-4 py-1.5 text-xs font-semibold text-[#7A3B63]">
          <Sparkles className="h-3.5 w-3.5 text-[#7A3B63]" />
          <span>Về DecoreX</span>
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold text-[#4A193C] sm:text-5xl">
          Giữ Lại Mùa Hoa Nở Mãi Trong Từng Mũi Sợi
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#6A495F]">
          DecoreX ra đời từ tình yêu dành cho những món quà thủ công không phai
          tàn — quy tụ 240 mẫu hoa len tinh tế cùng Xưởng Tự Mix Bó Hoa Thật
          cho người dùng Việt.
        </p>
      </div>

      <div className="mt-10 overflow-hidden rounded-[32px] border border-[#EAE0D6] bg-[#F4ECE4]">
        <img
          src="/images/story-craft.jpg"
          alt="Quy trình đan móc hoa len thủ công tại DecoreX"
          className="aspect-[16/9] w-full object-cover"
        />
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {STEPS.map((st) => (
          <div
            key={st.num}
            className="rounded-3xl border border-[#EAE0D6] bg-[#FFFDFB] p-6"
          >
            <span className="font-display text-4xl font-bold text-[#7A3B63]/70">
              {st.num}
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#4A193C]">
              {st.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#6A495F]">
              {st.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-3xl border border-[#EAE0D6] bg-[#F2EBF5] p-8 text-center sm:p-12">
        <Heart className="mx-auto h-7 w-7 text-[#7A3B63]" />
        <h2 className="font-display mt-3 text-3xl font-bold text-[#4A193C]">
          Cảm ơn bạn đã chọn món quà thủ công đầy kiên nhẫn
        </h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#6A495F]">
          Mỗi đơn hàng tại DecoreX đều góp phần nuôi dưỡng công việc đan
          móc tỉ mỉ của những người thợ thủ công Việt Nam.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-2 rounded-full bg-[#4A193C] px-7 py-3 text-xs font-semibold text-[#FBF6F0]"
          >
            <span>Ghé xem cửa hàng</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dat-theo-yeu-cau"
            className="rounded-full border border-[#C9B3BF] bg-[#FBF6F0] px-6 py-3 text-xs font-semibold text-[#4A193C]"
          >
            Đặt phối mẫu riêng
          </Link>
        </div>
      </div>
    </div>
  );
}
