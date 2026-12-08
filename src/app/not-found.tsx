import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[640px] px-4 pt-[110px] pb-20 text-center sm:px-6">
      <div className="glass-card p-8 text-[#5C164E] sm:p-11">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C164E]/75">
          404 • Không tìm thấy trang
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold italic text-[#5C164E] sm:text-5xl">
          Ôi, sợi len này đi lạc mất rồi!
        </h1>
        <GoldenBrushFlourish variant="under-center" />
        <p className="mt-3 text-sm text-[#5C164E]/85">
          Trang bạn đang tìm không tồn tại hoặc đã được chuyển đi. Quay lại
          trang chủ để ngắm thêm các mẫu hoa len xinh nhé.
        </p>
        <Link
          href="/"
          className="btn-plum-solid mt-7 inline-flex items-center gap-2 px-7 py-3 text-xs font-semibold"
        >
          <span>Về trang chủ DecoreX</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
