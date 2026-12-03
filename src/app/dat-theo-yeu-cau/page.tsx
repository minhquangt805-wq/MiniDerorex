"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import { SITE_CONFIG, YARN_COLORS } from "@/data/catalog";
import { BouquetBuilderStudio } from "@/components/BouquetBuilderStudio";

export default function CustomOrderPage() {
  const [mode, setMode] = useState<"builder" | "wholesale">("builder");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [itemType, setItemType] = useState("moc-khoa");
  const [pickedColors, setPickedColors] = useState<string[]>([
    "kem-sua",
    "hong-dat",
  ]);
  const [budget, setBudget] = useState("Đặt số lượng lớn (trên 10 món)");
  const [needDate, setNeedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const toggleColor = (id: string) => {
    setPickedColors((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    setSubmitted(true);
  };

  return (
    <div
      style={{ backgroundImage: "url('/images/scenic/bg-tu-mix-hoa.jpg')" }}
      className="relative min-h-dvh bg-cover bg-center bg-no-repeat pt-[84px] pb-12"
    >
      {/* Subtle warm ambient veil + sunlit top-left wash for crisp editorial serif readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_38%_30%_at_15%_16%,rgba(252,243,246,0.88)_0%,rgba(252,243,246,0.48)_52%,rgba(255,255,255,0.06)_100%)]"
      />

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        {mode === "builder" ? (
          <BouquetBuilderStudio onOpenWholesale={() => setMode("wholesale")} />
        ) : (
          <div className="mx-auto max-w-[1020px] pt-2">
            <button
              type="button"
              onClick={() => setMode("builder")}
              className="liquid-glass-nav-pill mb-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#4B0E36] hover:bg-white/65"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại Xưởng Tự Mix Bó Hoa</span>
            </button>

            {submitted ? (
              <div className="liquid-glass-card mx-auto max-w-xl p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#6F8267]/20 text-[#4B0E36]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-display mt-4 text-3xl font-bold italic text-[#4B0E36]">
                  Tiệm đã nhận yêu cầu của {name}!
                </h2>
                <p className="mt-2 text-sm text-[#4B0E36]/85">
                  DecoreX sẽ liên hệ qua Zalo <strong>{phone}</strong> sớm nhất
                  để báo giá xưởng và gửi mẫu sợi thật cho bạn nha.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-xl border border-[#4B0E36]/40 bg-white/45 px-5 py-2.5 text-xs font-semibold text-[#4B0E36]"
                  >
                    Gửi yêu cầu khác
                  </button>
                  <Link
                    href="/san-pham"
                    className="btn-plum-solid px-6 py-2.5 text-xs font-semibold"
                  >
                    Xem mẫu có sẵn
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="liquid-glass-card grid gap-8 p-6 sm:p-9 lg:grid-cols-12"
              >
                <div className="space-y-5 lg:col-span-7">
                  <div>
                    <h1 className="font-display text-3xl font-bold italic text-[#4B0E36] sm:text-4xl">
                      Đặt Sỉ Móc Khóa &amp; Quà Sự Kiện
                    </h1>
                    <p className="mt-1 text-xs text-[#4B0E36]/80">
                      Báo giá xưởng trực tiếp cho đơn nhóm lớp, công ty và sự
                      kiện từ 10 sản phẩm trở lên.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: "moc-khoa", label: "Móc khóa len (sỉ nhóm / lớp)" },
                      { id: "bo-hoa", label: "Bó hoa cỡ đại / sự kiện" },
                      { id: "chau-ban", label: "Chậu hoa để bàn tặng công ty" },
                      { id: "hop-qua", label: "Set hộp quà + Thú bông len" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setItemType(opt.id)}
                        className={`rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all ${
                          itemType === opt.id
                            ? "border-[#560D3D] bg-[#560D3D] text-white"
                            : "border-white/75 bg-white/35 text-[#4B0E36] hover:bg-white/55"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#4B0E36]">
                      Tone màu sợi len mong muốn:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {YARN_COLORS.map((c) => {
                        const active = pickedColors.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleColor(c.id)}
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
                              active
                                ? "border-[#560D3D] bg-[#560D3D] font-semibold text-white"
                                : "border-white/75 bg-white/35 text-[#4B0E36]"
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white/80"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span>{c.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="custom-budget"
                        className="mb-1 block text-xs font-semibold text-[#4B0E36]"
                      >
                        Quy mô đơn hàng
                      </label>
                      <select
                        id="custom-budget"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="liquid-glass-input"
                      >
                        <option>Dưới 300.000đ</option>
                        <option>300.000đ – 1.000.000đ</option>
                        <option>Đặt số lượng lớn (trên 10 món)</option>
                        <option>Quà sự kiện doanh nghiệp (30+ món)</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="custom-date"
                        className="mb-1 block text-xs font-semibold text-[#4B0E36]"
                      >
                        Ngày cần nhận hàng
                      </label>
                      <input
                        id="custom-date"
                        type="date"
                        value={needDate}
                        onChange={(e) => setNeedDate(e.target.value)}
                        className="liquid-glass-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-notes"
                      className="mb-1 block text-xs font-semibold text-[#4B0E36]"
                    >
                      Mô tả chi tiết yêu cầu *
                    </label>
                    <textarea
                      id="custom-notes"
                      rows={3}
                      required
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ví dụ: 25 móc khóa thỏ ôm hoa kèm thẻ tên lớp học, giao tại TP.HCM..."
                      className="liquid-glass-input"
                    />
                  </div>
                </div>

                <div className="liquid-glass-subcard flex flex-col justify-between p-6 lg:col-span-5">
                  <div className="space-y-4">
                    <h2 className="font-display text-2xl font-bold text-[#4B0E36]">
                      Thông tin nhận báo giá
                    </h2>

                    <div>
                      <label
                        htmlFor="custom-name"
                        className="mb-1 block text-xs font-semibold text-[#4B0E36]"
                      >
                        Họ và tên *
                      </label>
                      <input
                        id="custom-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nguyễn Minh Anh"
                        className="liquid-glass-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="custom-phone"
                        className="mb-1 block text-xs font-semibold text-[#4B0E36]"
                      >
                        Số điện thoại / Zalo *
                      </label>
                      <input
                        id="custom-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        pattern="^0[35789][0-9]{8}$"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0938682419"
                        className="liquid-glass-input"
                      />
                    </div>

                    <div className="rounded-xl border border-white/65 bg-white/35 p-3.5 text-xs leading-relaxed text-[#4B0E36]">
                      <p className="flex items-center gap-1.5 font-bold">
                        <Sparkles className="h-3.5 w-3.5 text-[#E3AA38]" />
                        <span>Ưu đãi đặt số lượng lớn</span>
                      </p>
                      <p className="mt-1">
                        • Từ 10–25 móc khóa: giảm 15% + tặng túi zip kraft từng
                        bé.
                        <br />• Trên 25 món: giảm 20–25% + in thẻ tên miễn phí.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2.5">
                    <button
                      type="submit"
                      className="btn-plum-solid w-full py-3.5 text-sm font-semibold"
                    >
                      Gửi yêu cầu báo giá xưởng
                    </button>
                    <a
                      href={SITE_CONFIG.zalo}
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full rounded-xl border border-[#4B0E36]/40 bg-white/40 py-3 text-center text-xs font-semibold text-[#4B0E36] hover:bg-white/65"
                    >
                      Nhắn Zalo trực tiếp ({SITE_CONFIG.hotline})
                    </a>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
