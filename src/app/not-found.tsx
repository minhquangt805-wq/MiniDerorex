import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[640px] px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B87D5B]">
        404 • Không tìm thấy trang
      </p>
      <h1 className="font-display mt-2 text-4xl font-bold text-[#2C241E] sm:text-5xl">
        Ôi, sợi len này đi lạc mất rồi!
      </h1>
      <p className="mt-3 text-sm text-[#5C4F44]">
        Trang bạn đang tìm không tồn tại hoặc đã được chuyển đi. Quay lại trang
        chủ để ngắm thêm các mẫu hoa len xinh nhé.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#2C241E] px-7 py-3 text-xs font-semibold text-[#FAF7F2] hover:bg-[#46382E]"
      >
        <span>Về trang chủ DecoreX</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
