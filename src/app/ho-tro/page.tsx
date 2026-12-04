import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG, formatVND } from "@/data/catalog";

export const metadata: Metadata = { title: "Hỗ trợ mua hàng · DecoreX" };

export default function SupportPage() {
  return (
    <article className="decorex-scene decorex-support">
      <div className="mx-auto grid min-h-[75vh] max-w-[1360px] gap-8 px-6 pb-16 pt-28 md:grid-cols-[0.8fr_1.2fr] md:items-start lg:px-12 lg:pt-36">
        <div>
          <h1 className="font-display text-6xl font-bold italic sm:text-7xl">Hỗ trợ</h1>
          <p className="mt-5 max-w-sm text-lg">Tìm thông tin về cách đặt hàng, giao hàng và chăm sóc đồ len.</p>
          <Link className="btn-plum-solid mt-7 inline-block px-6 py-3" href="/lien-he">Liên hệ DecoreX</Link>
        </div>
        <div className="liquid-glass-card decorex-support-questions p-5 sm:p-8">
          <details open>
            <summary>Tôi đặt hàng như thế nào?</summary>
            <p>Chọn sản phẩm và phân loại nếu có, kiểm tra số lượng trong giỏ, rồi điền thông tin giao hàng ở bước đặt hàng.</p>
            <Link href="/san-pham">Xem cửa hàng</Link>
          </details>
          <details>
            <summary>Tôi xem phí giao hàng ở đâu?</summary>
            <p>Phí giao hàng và tổng tiền hiển thị khi đặt hàng. Cửa hàng đang áp dụng miễn phí giao hàng tiêu chuẩn cho đơn đủ {formatVND(SITE_CONFIG.freeShippingThreshold)}.</p>
          </details>
          <details>
            <summary>Tôi xem tình trạng đơn hàng ở đâu?</summary>
            <p>Đăng nhập và mở mục Tài khoản. Nếu cần hỏi thêm, hãy gửi mã đơn để DecoreX tra cứu.</p>
            <Link href="/tai-khoan">Xem đơn của tôi</Link>
          </details>
          <details>
            <summary>Tôi nên chăm sóc đồ len như thế nào?</summary>
            <Link href="/goc-dan-moc/cach-ve-sinh-va-bao-quan-hoa-len-moc-khoa-len">Xem hướng dẫn vệ sinh và bảo quản</Link>
          </details>
        </div>
      </div>
    </article>
  );
}
