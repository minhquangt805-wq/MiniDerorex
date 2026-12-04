import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Điều khoản sử dụng · DecoreX" };

export default function TermsPage() {
  return (
    <article className="decorex-scene decorex-terms">
      <div className="mx-auto max-w-[1040px] px-5 pb-16 pt-28 lg:pt-32">
        <h1 className="font-display mb-6 text-5xl font-bold italic sm:text-7xl">Điều khoản sử dụng</h1>
        <div className="liquid-glass-card space-y-7 p-6 leading-relaxed sm:p-10">
          <p className="font-medium">Bản dự thảo nội dung để DecoreX duyệt trước khi công bố.</p>
          <section>
            <h2 className="font-display text-3xl font-bold">Tài khoản</h2>
            <p className="mt-1.5">Dùng địa chỉ email bạn có thể truy cập và giữ kín mật khẩu. Nếu cần hỗ trợ tài khoản, hãy liên hệ DecoreX.</p>
          </section>
          <section>
            <h2 className="font-display text-3xl font-bold">Đặt hàng</h2>
            <p className="mt-1.5">Kiểm tra sản phẩm, phân loại, thông tin người nhận, phí giao hàng và tổng tiền trước khi xác nhận.</p>
          </section>
          <section>
            <h2 className="font-display text-3xl font-bold">Hỗ trợ và liên hệ</h2>
            <p className="mt-1.5">Xem thông tin mua hàng tại <Link href="/ho-tro" className="underline underline-offset-4">Hỗ trợ</Link> hoặc gửi câu hỏi qua trang <Link href="/lien-he" className="underline underline-offset-4">Liên hệ</Link>.</p>
          </section>
        </div>
      </div>
    </article>
  );
}
