"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/data/catalog";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-[1160px] px-4 pt-[92px] pb-12 sm:px-6">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold italic text-[#5C164E] sm:text-5xl">
          Liên Hệ DecoreX
        </h1>
        <GoldenBrushFlourish variant="under-center" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="glass-card p-6 text-[#5C164E]">
            <h2 className="font-display text-2xl font-bold italic text-[#5C164E]">
              Thông tin xưởng len
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-[#5C164E]/88">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#5C164E]" />
                <div>
                  <p className="font-bold text-[#5C164E]">Địa chỉ</p>
                  <p>{SITE_CONFIG.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#5C164E]" />
                <div>
                  <p className="font-bold text-[#5C164E]">
                    Hotline &amp; Zalo tư vấn
                  </p>
                  <p>{SITE_CONFIG.hotline}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#5C164E]" />
                <div>
                  <p className="font-bold text-[#5C164E]">Email</p>
                  <p>{SITE_CONFIG.email}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#5C164E]" />
                <div>
                  <p className="font-bold text-[#5C164E]">Giờ hỗ trợ</p>
                  <p>{SITE_CONFIG.workingHours}</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="glass-card p-6 text-xs leading-relaxed text-[#5C164E]/90">
            <h3 className="font-display text-xl font-bold italic text-[#5C164E]">
              Chính sách giao hàng &amp; đổi trả
            </h3>
            <ul className="mt-3 space-y-2">
              <li>• Miễn phí giao hàng toàn quốc cho đơn từ 299.000đ.</li>
              <li>
                • Hỗ trợ giao hỏa tốc 2h nội thành cho các mẫu có sẵn tại tiệm.
              </li>
              <li>
                • Khách được kiểm tra hoa &amp; móc khóa len trước khi thanh
                toán COD. Đổi mới 1-1 miễn phí nếu sản phẩm bị bung mối sợi hoặc
                móp giấy gói do vận chuyển.
              </li>
            </ul>
          </div>
        </div>

        <div className="glass-card p-6 text-[#5C164E] sm:p-8 lg:col-span-7">
          {sent ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#3D5A35]" />
              <h2 className="font-display mt-3 text-3xl font-bold italic text-[#5C164E]">
                Đã gửi lời nhắn thành công!
              </h2>
              <p className="mt-2 text-sm text-[#5C164E]/85">
                DecoreX sẽ phản hồi bạn sớm nhất trong giờ làm việc nhé.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn-plum-solid mt-6 px-6 py-2.5 text-xs font-semibold"
              >
                Gửi thêm lời nhắn
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <h2 className="font-display text-2xl font-bold italic text-[#5C164E]">
                Gửi tin nhắn cho tiệm
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold text-[#5C164E]"
                  >
                    Họ và tên *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    autoComplete="name"
                    data-error="contact-name-error"
                    placeholder="Nguyễn An"
                    className="form-control mt-1.5"
                  />
                  <div id="contact-name-error" className="error-msg">
                    <span role="img" aria-label="Lỗi">
                      ⚠
                    </span>{" "}
                    Vui lòng nhập tên của bạn.
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-bold text-[#5C164E]"
                  >
                    Số điện thoại *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    pattern="^0[35789][0-9]{8}$"
                    data-error="contact-phone-error"
                    placeholder="0938682419"
                    className="form-control mt-1.5"
                  />
                  <div id="contact-phone-error" className="error-msg">
                    <span role="img" aria-label="Lỗi">
                      ⚠
                    </span>{" "}
                    Vui lòng nhập số điện thoại 10 chữ số.
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-msg"
                  className="block text-xs font-bold text-[#5C164E]"
                >
                  Nội dung cần hỗ trợ *
                </label>
                <textarea
                  id="contact-msg"
                  rows={5}
                  required
                  data-error="contact-msg-error"
                  placeholder="Hỏi về mẫu hoa, thời gian giao hỏa tốc, hoặc báo giá đơn quà tặng..."
                  className="form-control mt-1.5"
                />
                <div id="contact-msg-error" className="error-msg">
                  <span role="img" aria-label="Lỗi">
                    ⚠
                  </span>{" "}
                  Vui lòng nhập nội dung tin nhắn.
                </div>
              </div>

              <button
                type="submit"
                className="btn-plum-solid px-8 py-3.5 text-sm font-semibold"
              >
                Gửi tin nhắn cho DecoreX
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
