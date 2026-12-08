"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import { SITE_CONFIG, YARN_COLORS } from "@/data/catalog";
import { BouquetBuilderStudio } from "@/components/BouquetBuilderStudio";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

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

  if (mode === "builder") {
    return (
      <div className="relative min-h-screen overflow-x-clip pt-[88px] md:h-screen md:overflow-hidden">
        <BouquetBuilderStudio onOpenWholesale={() => setMode("wholesale")} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-[88px] pb-14">
      <div className="mx-auto max-w-[1020px] px-4 sm:px-6">
        <button
          type="button"
          onClick={() => setMode("builder")}
          className="liquid-glass-nav-pill mb-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#5C164E] hover:bg-white/60"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại Xưởng Tự Mix Bó Hoa</span>
        </button>

        {submitted ? (
          <div className="glass-card mx-auto max-w-xl p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/45 text-[#5C164E]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-4 text-3xl font-bold italic text-[#5C164E]">
              Tiệm đã nhận yêu cầu của {name}!
            </h2>
            <p className="mt-2 text-sm text-[#5C164E]/85">
              DecoreX sẽ liên hệ qua Zalo <strong>{phone}</strong> sớm nhất để
              báo giá xưởng và gửi mẫu sợi thật cho bạn nha.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="rounded-xl border border-white/70 bg-white/40 px-5 py-2.5 text-xs font-semibold text-[#5C164E]"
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
            className="glass-card grid gap-8 p-6 sm:p-9 lg:grid-cols-12"
          >
            <div className="space-y-5 lg:col-span-7">
              <div>
                <h1 className="font-display text-3xl font-bold italic text-[#5C164E] sm:text-4xl">
                  Đặt Sỉ Móc Khóa &amp; Quà Sự Kiện
                </h1>
                <GoldenBrushFlourish variant="under-left" />
                <p className="mt-1 text-xs text-[#5C164E]/80">
                  Báo giá xưởng trực tiếp cho đơn nhóm lớp, công ty và sự kiện
                  từ 10 sản phẩm trở lên.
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
                        ? "border-[#5C164E] bg-[#5C164E] text-white"
                        : "border-white/65 bg-white/30 text-[#5C164E] hover:bg-white/55"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold text-[#5C164E]">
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
                            ? "border-[#5C164E] bg-[#5C164E] font-semibold text-white"
                            : "border-white/65 bg-white/30 text-[#5C164E]"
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
                    className="mb-1 block text-xs font-semibold text-[#5C164E]"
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
                    className="mb-1 block text-xs font-semibold text-[#5C164E]"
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
                  className="mb-1 block text-xs font-semibold text-[#5C164E]"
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
                <h2 className="font-display text-2xl font-bold text-[#5C164E]">
                  Thông tin nhận báo giá
                </h2>

                <div>
                  <label
                    htmlFor="custom-name"
                    className="mb-1 block text-xs font-semibold text-[#5C164E]"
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
                    className="mb-1 block text-xs font-semibold text-[#5C164E]"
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

                <div className="rounded-xl border border-white/60 bg-white/30 p-3.5 text-xs leading-relaxed text-[#5C164E]">
                  <p className="flex items-center gap-1.5 font-bold">
                    <Sparkles className="h-3.5 w-3.5 text-[#DFAA3B]" />
                    <span>Ưu đãi đặt số lượng lớn</span>
                  </p>
                  <p className="mt-1">
                    • Từ 10–25 móc khóa: giảm 15% + tặng túi zip kraft từng bé.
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
                  className="block w-full rounded-xl border border-white/70 bg-white/40 py-3 text-center text-xs font-semibold text-[#5C164E] hover:bg-white/65"
                >
                  Nhắn Zalo trực tiếp ({SITE_CONFIG.hotline})
                </a>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
