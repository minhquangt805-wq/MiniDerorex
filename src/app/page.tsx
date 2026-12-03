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
  CATEGORIES,
  PRODUCTS,
  TESTIMONIALS,
  formatVND,
} from "@/data/catalog";
import { HeroCarousel } from "@/components/HeroCarousel";
import { HomeFeaturedProducts } from "@/components/HomeFeaturedProducts";

const TRUST_ITEMS = [
  {
    icon: HeartHandshake,
    title: "240 Mẫu Sản Phẩm Đồng Bộ",
    desc: "Đầy đủ 2.807 phân loại màu sắc & kích cỡ đã duyệt giá từ kho DecoreX.",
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
    title: "Giao Hỏa Tốc & Toàn Quốc",
    desc: "Hỗ trợ ship gấp 2h nội thành và kiểm hàng trước khi thanh toán COD.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* 1. FULL-BLEED SUNLIT EDITORIAL HERO ("Gửi nhau một nhành len") */}
      <HeroCarousel />

      {/* 2. IMMEDIATELY BELOW HERO: CLEAN UNDERLINE TABS + 4-COLUMN GALLERY PRODUCT CARDS */}
      <HomeFeaturedProducts />

      {/* 3. FEATURED REAL-LIFE BOUQUET STUDIO SPOTLIGHT BANNER (Deep Mulberry Plum × Golden Yarn) */}
      <section className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[26px] border border-[#6E345A]/40 bg-gradient-to-br from-[#4A193C] via-[#592148] to-[#36102B] p-7 text-[#FBF6F0] shadow-[0_24px_56px_rgba(74,25,60,0.2)] sm:p-10 lg:p-12">
          {/* Warm ambient golden-lavender glow behind bouquet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#DDA53E]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 h-60 w-60 rounded-full bg-[#D8B4E2]/12 blur-3xl"
          />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDA53E]/45 bg-[#DDA53E]/15 px-3.5 py-1 text-xs font-semibold text-[#F6D58E]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tính năng độc quyền tại DecoreX</span>
              </span>
              <h2 className="font-display mt-3.5 text-3xl font-bold italic leading-tight text-[#FBF6F0] sm:text-5xl">
                Xưởng Tự Mix Bó Hoa Len Như Bó Thật
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#EEDFE8] sm:text-[15px]">
                Chọn 6 kiểu giấy gói thật sắc nét, kéo thả từng nhành hoa tulip,
                hồng xoắn, hướng dương, lá khuynh diệp và bé thỏ/gấu mini vào
                phễu giấy — cành tự xoay góc theo điểm buộc nơ và bật thử{" "}
                <strong>Đèn LED Ban Đêm</strong> trước khi đặt!
              </p>

              {/* Quick recipe feature tags */}
              <div className="mt-5 flex flex-wrap gap-2 text-xs text-[#F5E9F0]">
                <span className="rounded-[5px] border border-white/18 bg-white/8 px-3 py-1">
                  ✦ 6 mẫu giấy gói ảnh thật sắc nét
                </span>
                <span className="rounded-[5px] border border-white/18 bg-white/8 px-3 py-1">
                  ✦ 15 cành hoa macro &amp; thú mini
                </span>
                <span className="rounded-[5px] border border-white/18 bg-white/8 px-3 py-1">
                  ✦ Tự xoay góc buộc nơ &amp; tải PNG 1440px
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/dat-theo-yeu-cau"
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-[5px] bg-[#DDA53E] px-7 py-3.5 text-sm font-bold text-[#36102B] shadow-lg transition-all hover:bg-[#E7B657]"
                >
                  <Wand2 className="h-4 w-4" />
                  <span>Mở Xưởng Tự Mix ngay</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs text-[#E4CEE0]">
                  Giá minh bạch chỉ từ 15.000₫/cành
                </span>
              </div>
            </div>

            {/* Live Photorealistic Layered Bouquet Visual Preview */}
            <div className="lg:col-span-5">
              <Link
                href="/dat-theo-yeu-cau"
                aria-label="Xem trước bó hoa tự mix thật tại Xưởng DecoreX"
                className="group relative mx-auto block aspect-square w-full max-w-[330px] overflow-hidden rounded-[22px] border border-white/25 bg-[radial-gradient(circle_at_50%_40%,#FFFDFB_0%,#F4ECE4_70%,#E9DFD4_100%)] shadow-2xl"
              >
                {/* Back Kraft Paper */}
                <img
                  src="/images/builder/wrap-kraft-moc-back.png"
                  alt=""
                  aria-hidden="true"
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-[4%] h-[96%] w-full object-contain"
                />
                {/* Inner Cone Pocket Ambient Occlusion */}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      "radial-gradient(ellipse 36% 28% at 50% 47%, rgba(36,22,12,0.34) 0%, rgba(44,28,16,0.14) 55%, rgba(44,28,16,0) 100%)",
                  }}
                  className="pointer-events-none absolute inset-0"
                />
                {/* Stems tucked cleanly inside cone */}
                <div
                  aria-hidden="true"
                  style={{
                    clipPath:
                      "polygon(0% 0%, 100% 0%, 100% 43%, 66% 46%, 58% 60%, 50% 70%, 42% 60%, 34% 46%, 0% 43%)",
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  <img
                    src="/images/builder/eucalyptus.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[34%] top-[21%] w-[19%] -translate-x-1/2 -translate-y-[22%] -rotate-[24deg] brightness-95 object-contain"
                  />
                  <img
                    src="/images/builder/eucalyptus.png"
                    alt=""
                    loading="lazy"
                    className="absolute left-[66%] top-[21%] w-[19%] -translate-x-1/2 -translate-y-[22%] rotate-[24deg] -scale-x-100 brightness-95 object-contain"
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
                    className="absolute left-[51%] top-[32%] w-[23%] -translate-x-1/2 -translate-y-[22%] object-contain drop-shadow-[2px_9px_10px_rgba(38,24,16,0.3)] transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(38,24,14,0) 36%, rgba(38,24,14,0.20) 50%, rgba(38,24,14,0.34) 64%)",
                    }}
                    className="pointer-events-none absolute inset-x-[27%] inset-y-0 z-[5]"
                  />
                </div>
                {/* Front Kraft Cone + Satin Bow */}
                <img
                  src="/images/builder/wrap-kraft-moc-front.png"
                  alt="Bó hoa len tự mix ảnh thật tại DecoreX"
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-[4%] z-10 h-[96%] w-full object-contain drop-shadow-lg"
                />

                {/* Floating live price chips */}
                <span className="absolute left-3 top-3 z-20 rounded bg-[#4A193C]/88 px-2.5 py-1 text-[10.5px] font-semibold text-[#FBF6F0] backdrop-blur-xs">
                  Tulip 30K
                </span>
                <span className="absolute right-3 top-3 z-20 rounded bg-[#FFFDFB]/92 px-2.5 py-1 text-[10.5px] font-semibold text-[#4A193C] shadow-xs">
                  Thỏ Mini 45K
                </span>
                <span className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded bg-[#4A193C]/92 px-3.5 py-1 text-[11px] font-semibold text-[#F6D58E] shadow-md transition-transform group-hover:scale-105">
                  Bấm để tự mix bó hoa của bạn →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AIRY TRUST PROMISE STRIP */}
      <section className="mt-12 border-y border-[#EAE0D6] bg-[#F5EDE5]/75">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-5 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2D4C9] bg-[#FBF6F0] text-[#4A193C]">
                  <Icon strokeWidth={1.7} className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#4A193C]">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#6A495F]">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. VISUAL CATEGORY SHOWCASE (ALL 8 REAL DECOREX CATEGORIES) */}
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A3B63]">
              8 danh mục chính hãng DecoreX
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold italic text-[#4A193C] sm:text-4xl">
              Khám Phá Thế Giới Hoa Len DecoreX
            </h2>
          </div>
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6A495F] underline underline-offset-4 hover:text-[#4A193C]"
          >
            <span>Xem toàn bộ {PRODUCTS.length} sản phẩm</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const count = PRODUCTS.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                href={`/san-pham?danh-muc=${cat.slug}`}
                className="group block"
              >
                <div className="relative aspect-[4/3.4] overflow-hidden rounded-[12px] bg-[#F4ECE4] shadow-[0_4px_16px_rgba(74,25,60,0.055)] ring-1 ring-inset ring-[#4A193C]/6 transition-shadow duration-300 group-hover:shadow-[0_14px_30px_rgba(74,25,60,0.12)]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    width={600}
                    height={510}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span className="absolute right-2.5 top-2.5 rounded bg-[#4A193C]/82 px-2 py-0.5 text-[10.5px] font-semibold text-[#FBF6F0] backdrop-blur-xs">
                    {count} mẫu
                  </span>
                </div>
                <div className="pt-2.5">
                  <h3 className="font-display text-[22px] font-bold text-[#4A193C] transition-colors group-hover:text-[#7A3B63]">
                    {cat.shortName}
                  </h3>
                  <p className="text-xs font-medium text-[#8F7484]">
                    Chỉ từ {formatVND(cat.priceFrom)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Shop by Occasion Quick Strip */}
        <div className="mt-12 rounded-2xl border border-[#EAE0D6] bg-[#F2EBF5]/55 p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A3B63]">
                Gợi ý nhanh theo dịp tặng
              </p>
              <h3 className="font-display mt-0.5 text-2xl font-bold text-[#4A193C]">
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
                  className="rounded-[5px] border border-[#DDD0D8] bg-[#FFFDFB] px-4 py-2 text-xs font-semibold text-[#4A193C] shadow-2xs transition-colors hover:border-[#4A193C] hover:bg-[#4A193C] hover:text-[#FBF6F0]"
                >
                  {occ.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. ARTISAN STORY SECTION ("Chuyện Của DecoreX") */}
      <section className="relative mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[26px] border border-[#EAE0D6] bg-[#F4ECE4] px-6 py-12 sm:px-12 lg:py-16">
          <span
            aria-hidden="true"
            className="font-display pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-7xl font-bold italic text-[#4A193C]/[0.05] sm:text-9xl"
          >
            DecoreX Studio
          </span>

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[18px] border-4 border-[#FBF6F0] shadow-lg">
                <img
                  src="/images/story-craft.jpg"
                  alt="Đôi tay người thợ đang đan móc hoa len tại DecoreX"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A3B63]">
                Về thương hiệu DecoreX
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold italic text-[#4A193C] sm:text-4xl">
                Chuyện Của DecoreX
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#6A495F]">
                Từ những cuộn sợi Milk Cotton mềm mại và chiếc kim móc quen
                thuộc, <strong>DecoreX</strong> quy tụ hơn{" "}
                <strong>{PRODUCTS.length} mẫu thiết kế thủ công</strong> — từ bó
                hoa hồng tai thỏ Bunny, hoa hướng dương tốt nghiệp đến hàng chục
                mẫu chậu hoa mini và móc khóa len xinh xắn.
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#6A495F]">
                Mỗi món quà rời khỏi xưởng đều được kiểm tra từng mũi sợi, gói
                giấy mỹ thuật chống sốc cẩn thận và gửi kèm tấm thiệp viết tay
                miễn phí để người nhận cảm nhận trọn vẹn tấm lòng của bạn.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2D4C9] pt-6">
                <div>
                  <p className="font-display text-2xl font-bold italic text-[#4A193C]">
                    DecoreX Team
                  </p>
                  <p className="text-xs text-[#8F7484]">
                    Xưởng Hoa Len &amp; Quà Tặng Thủ Công Việt Nam
                  </p>
                </div>
                <Link
                  href="/cau-chuyen"
                  className="inline-flex items-center gap-2 rounded-[5px] bg-[#4A193C] px-5 py-2.5 text-xs font-semibold text-[#FBF6F0] transition-colors hover:bg-[#36102B]"
                >
                  <span>Đọc thêm về DecoreX</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. VIETNAMESE CUSTOMER TESTIMONIALS */}
      <section className="mt-16 border-y border-[#EAE0D6] bg-[#F5EDE5]/65 py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A3B63]">
              Lời nhắn thương mến
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold italic text-[#4A193C] sm:text-4xl">
              Khách Hàng Nói Gì Về DecoreX
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((rv) => (
              <article
                key={rv.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-6 shadow-2xs"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-[#DDA53E]">
                    {Array.from({ length: rv.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#6A495F]">
                    &ldquo;{rv.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 border-t border-[#EAE0D6] pt-4">
                  <p className="text-sm font-semibold text-[#4A193C]">
                    {rv.customerName}{" "}
                    <span className="font-normal text-[#8F7484]">
                      • {rv.location}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#7A3B63]">
                    Đã mua: {rv.productBought}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. LATEST BLOG POSTS */}
      <section className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A3B63]">
              Góc đan móc &amp; chia sẻ
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold italic text-[#4A193C] sm:text-4xl">
              Nhật Ký DecoreX
            </h2>
          </div>
          <Link
            href="/goc-dan-moc"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6A495F] underline underline-offset-4 hover:text-[#4A193C]"
          >
            <span>Đọc tất cả bài viết</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <article key={post.id} className="group">
              <Link
                href={`/goc-dan-moc/${post.slug}`}
                className="block aspect-[4/3] overflow-hidden rounded-[12px] bg-[#F4ECE4] shadow-[0_4px_14px_rgba(74,25,60,0.06)]"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="pt-3.5">
                <div className="flex items-center gap-2 text-xs text-[#8F7484]">
                  <span className="font-semibold text-[#7A3B63]">
                    {post.category}
                  </span>
                  <span>•</span>
                  <span>{post.publishedAt}</span>
                </div>
                <Link
                  href={`/goc-dan-moc/${post.slug}`}
                  className="font-display mt-1.5 block text-2xl font-bold leading-snug text-[#4A193C] transition-colors group-hover:text-[#7A3B63]"
                >
                  {post.title}
                </Link>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6A495F]">
                  {post.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
