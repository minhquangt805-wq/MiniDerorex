import Link from "next/link";
import {
  ArrowRight,
  Box,
  Gift,
  HeartHandshake,
  Sparkles,
  Star,
  Truck,
  Wand2,
} from "lucide-react";
import {
  BLOG_POSTS,
  TESTIMONIALS,
  TOTAL_VARIANTS,
  VISIBLE_CATEGORIES,
  VISIBLE_PRODUCTS,
  formatVND,
} from "@/data/catalog";
import { HeroCarousel } from "@/components/HeroCarousel";
import { HomeFeaturedProducts } from "@/components/HomeFeaturedProducts";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

const TRUST_ITEMS = [
  {
    icon: HeartHandshake,
    title: `${VISIBLE_PRODUCTS.length} Mẫu Hoa Len & Quà Tặng`,
    desc: `Đầy đủ ${TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại màu sắc & kích cỡ, ưu tiên ảnh Studio HD sắc nét tại DecoreX.`,
  },
  {
    icon: Box,
    title: "Xưởng Tự Mix Bó Hoa Thật",
    desc: "Ghép từng nhành hoa len macro, chọn giấy gói & soi nét HD 1440px.",
  },
  {
    icon: Gift,
    title: "Miễn Phí Thiệp Viết Tay",
    desc: "Gói giấy mỹ thuật chỉn chu, viết nắn nót lời chúc theo yêu cầu.",
  },
  {
    icon: Truck,
    title: "Giao Hàng Toàn Quốc",
    desc: "Cần giao gấp? Nhắn shop trước khi đặt. Bạn có thể kiểm hàng trước khi thanh toán COD.",
  },
];

export default function HomePage() {
  return (
    <div className="pb-6">
      {/* 1. FLOATING LIQUID-GLASS SUNLIT EDITORIAL HERO */}
      <HeroCarousel />

      {/* 2. GLASS CATEGORY TABS + 4-COLUMN GLASS PRODUCT CARDS */}
      <HomeFeaturedProducts />

      {/* 3. FROSTED LIQUID-GLASS BOUQUET STUDIO SPOTLIGHT (NO SOLID PURPLE BOX) */}
      <section className="mx-auto max-w-[1320px] px-4 py-4 sm:px-6 lg:px-8">
        <div className="glass-card relative overflow-hidden p-7 text-[#5C164E] sm:p-10 lg:p-12">
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="liquid-glass-nav-pill inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-semibold text-[#5C164E]">
                <Sparkles className="h-3.5 w-3.5 text-[#DFAA3B]" />
                <span>Tính năng độc quyền tại DecoreX</span>
              </span>
              <h2 className="font-display mt-3.5 text-3xl font-bold italic leading-tight text-[#5C164E] sm:text-5xl">
                Xưởng Tự Mix Bó Hoa Len Như Bó Thật
              </h2>
              <GoldenBrushFlourish variant="under-left" />
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C164E]/88 sm:text-[15.5px]">
                Chọn 6 kiểu giấy gói thật sắc nét, kéo thả từng nhành hoa tulip,
                hồng xoắn, hướng dương, lá khuynh diệp và bé thỏ/gấu mini vào
                phễu giấy — cành tự xoay góc theo điểm buộc nơ và bật thử{" "}
                <strong>Đèn LED Ban Đêm</strong> trước khi đặt!
              </p>

              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[#5C164E]">
                <span className="rounded-full border border-white/65 bg-white/30 px-3 py-1">
                  ✦ 6 mẫu giấy gói ảnh thật sắc nét
                </span>
                <span className="rounded-full border border-white/65 bg-white/30 px-3 py-1">
                  ✦ 15 cành hoa macro &amp; thú mini
                </span>
                <span className="rounded-full border border-white/65 bg-white/30 px-3 py-1">
                  ✦ Tự xoay góc buộc nơ &amp; tải PNG 1440px
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/tu-mix-hoa"
                  className="btn-plum-solid inline-flex shrink-0 items-center gap-2.5 px-7 py-3.5 text-sm font-semibold"
                >
                  <Wand2 className="h-4 w-4 text-[#DFAA3B]" />
                  <span>Mở Xưởng Tự Mix ngay</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs font-semibold text-[#5C164E]/80">
                  Giá minh bạch chỉ từ 15.000đ/cành
                </span>
              </div>
            </div>

            {/* Live 3-Layer Absolute PNG Bouquet Preview */}
            <div className="lg:col-span-5">
              <Link
                href="/tu-mix-hoa"
                aria-label="Xem trước bó hoa tự mix thật tại Xưởng DecoreX"
                className="liquid-glass-subcard group relative mx-auto block aspect-square w-full max-w-[330px] overflow-hidden p-2 transition-transform duration-300 hover:scale-[1.02]"
              >
                <img
                  src="/images/builder/wrap-kraft-moc-back.png"
                  alt=""
                  aria-hidden="true"
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-[4%] z-10 h-[96%] w-full object-contain"
                />
                <div
                  aria-hidden="true"
                  style={{
                    clipPath:
                      "polygon(0% 0%, 100% 0%, 100% 43%, 66% 46%, 58% 60%, 50% 70%, 42% 60%, 34% 46%, 0% 43%)",
                  }}
                  className="pointer-events-none absolute inset-0 z-20"
                >
                  <img
                    src="/images/builder/eucalyptus.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[34%] top-[21%] w-[19%] -translate-x-1/2 -translate-y-[22%] -rotate-[24deg] object-contain"
                  />
                  <img
                    src="/images/builder/eucalyptus.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[66%] top-[21%] w-[19%] -translate-x-1/2 -translate-y-[22%] rotate-[24deg] -scale-x-100 object-contain"
                  />
                  <img
                    src="/images/builder/tulip-cream.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[40%] top-[23%] w-[21%] -translate-x-1/2 -translate-y-[22%] -rotate-[14deg] object-contain drop-shadow-[2px_7px_8px_rgba(38,24,16,0.24)]"
                  />
                  <img
                    src="/images/builder/rose-blush.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[50%] top-[20%] w-[24%] -translate-x-1/2 -translate-y-[22%] object-contain drop-shadow-[2px_8px_9px_rgba(38,24,16,0.26)]"
                  />
                  <img
                    src="/images/builder/tulip-lavender.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[60%] top-[24%] w-[21%] -translate-x-1/2 -translate-y-[22%] rotate-[14deg] -scale-x-100 object-contain drop-shadow-[-2px_7px_8px_rgba(38,24,16,0.24)]"
                  />
                  <img
                    src="/images/builder/daisy.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[40%] top-[33%] w-[22%] -translate-x-1/2 -translate-y-[22%] -rotate-[12deg] object-contain drop-shadow-[2px_8px_9px_rgba(38,24,16,0.26)]"
                  />
                  <img
                    src="/images/builder/bunny.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[51%] top-[32%] w-[23%] -translate-x-1/2 -translate-y-[22%] object-contain drop-shadow-[2px_9px_10px_rgba(38,24,16,0.3)]"
                  />
                </div>
                <img
                  src="/images/builder/wrap-kraft-moc-front.png"
                  alt="Bó hoa len tự mix ảnh thật tại DecoreX"
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-[4%] z-30 h-[96%] w-full object-contain drop-shadow-lg"
                />

                <span className="liquid-glass-nav-pill absolute bottom-3 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap px-4 py-1.5 text-[11.5px] font-bold text-[#5C164E]">
                  Bấm để tự mix bó hoa của bạn →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LIQUID-GLASS TRUST PROMISE STRIP */}
      <section className="mx-auto mt-8 max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="glass-card flex items-start gap-3.5 p-5 text-[#5C164E]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/70 bg-white/35 text-[#5C164E]">
                  <Icon strokeWidth={1.7} className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-[17px] font-bold text-[#5C164E]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C164E]/80">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. 8 REAL DECOREX CATEGORIES IN FROSTED GLASS */}
      <section className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-3xl font-bold italic text-[#5C164E] sm:text-4xl">
              Khám Phá Thế Giới Hoa Len DecoreX
            </h2>
            <GoldenBrushFlourish variant="under-left" className="mx-auto sm:mx-0" />
          </div>
          <Link
            href="/san-pham"
            className="liquid-glass-nav-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#5C164E] hover:bg-white/55"
          >
            <span>Xem toàn bộ {VISIBLE_PRODUCTS.length} sản phẩm</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {VISIBLE_CATEGORIES.map((cat) => {
            const products = VISIBLE_PRODUCTS.filter(
              (p) => p.categoryId === cat.id
            );
            const priceFrom = Math.min(...products.map((product) => product.price));
            return (
              <Link
                key={cat.id}
                href={`/san-pham?danh-muc=${cat.slug}`}
                className="glass-card glass-hover-lift group block p-2.5"
              >
                <div className="relative aspect-[4/3.4] overflow-hidden rounded-[16px] border border-white/60 bg-white/30">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    width={600}
                    height={510}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span className="absolute right-2 top-2 rounded-full border border-white/65 bg-[#5C164E]/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                    {products.length} mẫu
                  </span>
                </div>
                <div className="px-1 pt-2.5 pb-1">
                  <h3 className="font-display text-[20px] font-bold text-[#5C164E] group-hover:underline">
                    {cat.shortName}
                  </h3>
                  <p className="text-xs font-semibold text-[#5C164E]/75">
                    Từ {formatVND(priceFrom)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Shop by Occasion Glass Strip */}
        <div className="glass-card mt-8 p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5C164E]/75">
                Gợi ý nhanh theo dịp tặng
              </p>
              <h3 className="font-display mt-0.5 text-2xl font-bold italic text-[#5C164E]">
                Bạn đang tìm quà cho dịp nào?
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "🎓 Lễ Tốt nghiệp", dip: "Tốt nghiệp" },
                { label: "🎂 Quà Sinh nhật", dip: "Sinh nhật" },
                { label: "💐 Kỷ niệm & Hẹn hò", dip: "Kỷ niệm & Hẹn hò" },
                { label: "🎀 Ngày lễ 8/3 – 20/10", dip: "Ngày lễ 8/3 - 20/10" },
                { label: "🪴 Decor bàn làm việc", dip: "Tự thưởng / Decor bàn" },
              ].map((occ) => (
                <Link
                  key={occ.dip}
                  href={`/san-pham?dip=${encodeURIComponent(occ.dip)}`}
                  className="rounded-full border border-white/65 bg-white/35 px-4 py-2 text-xs font-semibold text-[#5C164E] transition-colors hover:bg-[#5C164E] hover:text-white"
                >
                  {occ.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. ARTISAN STORY IN FROSTED GLASS */}
      <section className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="glass-card relative overflow-hidden px-6 py-10 sm:px-10 lg:py-12">
          <div className="relative grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[18px] border border-white/75 shadow-lg">
                <img
                  src="/images/story-craft.jpg"
                  alt="Đôi tay người thợ đang đan móc hoa len tại DecoreX"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="text-[#5C164E] lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C164E]/75">
                Về thương hiệu DecoreX
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold italic text-[#5C164E] sm:text-4xl">
                Chuyện Của DecoreX
              </h2>
              <GoldenBrushFlourish variant="under-left" />
              <p className="mt-3 text-[15px] leading-relaxed text-[#5C164E]/88">
                Từ những cuộn sợi Milk Cotton mềm mại và chiếc kim móc quen
                thuộc, <strong>DecoreX</strong> quy tụ hơn{" "}
                <strong>{VISIBLE_PRODUCTS.length} mẫu thiết kế thủ công</strong> — từ bó
                hoa hồng tai thỏ Bunny, hoa hướng dương tốt nghiệp đến hàng chục
                mẫu chậu hoa mini và móc khóa len xinh xắn.
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#5C164E]/88">
                Mỗi món quà rời khỏi xưởng đều được kiểm tra từng mũi sợi, gói
                giấy mỹ thuật chống sốc cẩn thận và gửi kèm tấm thiệp viết tay
                miễn phí để người nhận cảm nhận trọn vẹn tấm lòng của bạn.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/55 pt-5">
                <div>
                  <p className="font-display text-2xl font-bold italic text-[#5C164E]">
                    DecoreX Team
                  </p>
                  <p className="text-xs text-[#5C164E]/75">
                    Xưởng Hoa Len &amp; Quà Tặng Thủ Công Việt Nam
                  </p>
                </div>
                <Link
                  href="/cau-chuyen"
                  className="btn-plum-solid inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                >
                  <span>Đọc thêm về DecoreX</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER TESTIMONIALS IN GLASS CARDS */}
      <section className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold italic text-[#5C164E] sm:text-4xl">
            Khách Hàng Nói Gì Về DecoreX
          </h2>
          <GoldenBrushFlourish variant="under-center" />
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((rv) => (
            <article
              key={rv.id}
              className="glass-card glass-hover-lift flex flex-col justify-between p-6 text-[#5C164E]"
            >
              <div>
                <div className="flex items-center gap-0.5 text-[#DFAA3B]">
                  {Array.from({ length: rv.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-[#5C164E]/90">
                  &ldquo;{rv.comment}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-white/55 pt-3.5">
                <p className="text-sm font-bold text-[#5C164E]">
                  {rv.customerName}{" "}
                  <span className="font-normal text-[#5C164E]/75">
                    • {rv.location}
                  </span>
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#5C164E]/80">
                  Đã mua: {rv.productBought}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. LATEST BLOG POSTS IN GLASS CARDS */}
      <section className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-3xl font-bold italic text-[#5C164E] sm:text-4xl">
              Nhật Ký DecoreX
            </h2>
            <GoldenBrushFlourish variant="under-left" className="mx-auto sm:mx-0" />
          </div>
          <Link
            href="/goc-dan-moc"
            className="liquid-glass-nav-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#5C164E] hover:bg-white/55"
          >
            <span>Đọc tất cả bài viết</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <article
              key={post.id}
              className="glass-card glass-hover-lift group p-3 text-[#5C164E]"
            >
              <Link
                href={`/goc-dan-moc/${post.slug}`}
                className="block aspect-[4/3] overflow-hidden rounded-[16px] border border-white/60 bg-white/30"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="px-1 pt-3.5 pb-1">
                <div className="flex items-center gap-2 text-xs text-[#5C164E]/75">
                  <span className="font-bold text-[#5C164E]">
                    {post.category}
                  </span>
                  <span>•</span>
                  <span>{post.publishedAt}</span>
                </div>
                <Link
                  href={`/goc-dan-moc/${post.slug}`}
                  className="font-display mt-1.5 block text-2xl font-bold leading-snug text-[#5C164E] group-hover:underline"
                >
                  {post.title}
                </Link>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C164E]/82">
                  {post.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
