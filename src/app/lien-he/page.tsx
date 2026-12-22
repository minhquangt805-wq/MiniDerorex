import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE_CONFIG, formatVND } from "@/data/catalog";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

export const metadata: Metadata = {
  title: "Liên hệ và giao hàng | DecoreX",
  description: "Liên hệ DecoreX qua Zalo, điện thoại hoặc email để hỏi về sản phẩm và đơn hàng.",
};

export default function ContactPage() {
  const phoneHref = `tel:${SITE_CONFIG.hotline.replace(/\s/g, "")}`;
  const emailHref = `mailto:${SITE_CONFIG.email}`;

  return (
    <div className="mx-auto max-w-[1160px] px-4 pt-[92px] pb-12 sm:px-6">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold italic text-[#5C164E] sm:text-5xl">
          Liên hệ DecoreX
        </h1>
        <GoldenBrushFlourish variant="under-center" />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="glass-card p-6 text-[#5C164E] sm:p-8">
          <h2 className="font-display text-2xl font-bold italic">Hỏi về mẫu hoa hoặc đơn hàng</h2>
          <p className="mt-3 text-sm leading-relaxed">
            Nhắn Zalo để hỏi mẫu còn hàng, phối hoa hoặc hẹn giờ giao. Nếu đã đặt hàng,
            bạn gửi kèm mã đơn để shop tìm nhanh hơn.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={SITE_CONFIG.zalo} target="_blank" rel="noreferrer"
              className="btn-plum-solid inline-flex min-h-11 items-center gap-2 px-4 py-2 text-sm font-semibold">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Nhắn Zalo
            </a>
            <a href={phoneHref} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#5C164E]/45 px-4 py-2 text-sm font-semibold">
              <Phone className="h-4 w-4" aria-hidden="true" /> Gọi {SITE_CONFIG.hotline}
            </a>
          </div>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <a href={emailHref} className="break-all underline underline-offset-4">{SITE_CONFIG.email}</a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {SITE_CONFIG.address}
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {SITE_CONFIG.workingHours}
            </li>
          </ul>
        </section>

        <section className="glass-card p-6 text-[#5C164E] sm:p-8">
          <h2 className="font-display text-2xl font-bold italic">Giao hàng, thanh toán và đổi trả</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed">
            <li>Phí giao tiêu chuẩn {formatVND(SITE_CONFIG.standardShippingFee)} do khách thanh toán và được cộng vào tổng đơn khi đặt hàng. Shop cảm ơn bạn đã thông cảm cho chi phí vận chuyển.</li>
            <li>Nếu cần giao gấp, bạn nhắn shop kiểm tra mẫu còn sẵn và thời gian giao trước khi đặt.</li>
            <li>Shop nhận tiền mặt khi giao hàng hoặc chuyển khoản VietQR. Bó đặt làm và tự mix
              cần cọc {SITE_CONFIG.customBouquetDepositPercent}% để xưởng bắt đầu làm.</li>
            <li>Bạn có thể kiểm hàng trước khi thanh toán COD. Nếu sản phẩm bung mối len hoặc
              móp giấy gói do vận chuyển, liên hệ shop để được hỗ trợ đổi mới.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
