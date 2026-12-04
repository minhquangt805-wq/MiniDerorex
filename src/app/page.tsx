import Link from "next/link";
import { ArrowRight, Gift, Truck } from "lucide-react";
import { BLOG_POSTS, CATEGORIES, TESTIMONIALS, formatVND } from "@/data/catalog";
import { HeroCarousel } from "@/components/HeroCarousel";
import { HomeFeaturedProducts } from "@/components/HomeFeaturedProducts";

const OCCASIONS = [
  { label: "Tốt nghiệp", value: "Tốt nghiệp" },
  { label: "Sinh nhật", value: "Sinh nhật" },
  { label: "Kỷ niệm", value: "Kỷ niệm & Hẹn hò" },
  { label: "Ngày lễ 8/3 và 20/10", value: "Ngày lễ 8/3 - 20/10" },
  { label: "Trang trí bàn", value: "Tự thưởng / Decor bàn" },
];

export default function HomePage() {
  return (
    <div className="decorex-home">
      <div className="decorex-home-scene decorex-scene">
        <HeroCarousel />
        <HomeFeaturedProducts />
      </div>

      <div className="decorex-home-scroll">
        <section className="decorex-home-feature decorex-home-feature-mix" aria-labelledby="home-mix-title">
          <div className="decorex-home-feature-inner">
            <div className="decorex-home-reveal liquid-glass-card decorex-home-feature-copy">
              <h2 id="home-mix-title" className="decorex-home-heading">Tự mix bó hoa</h2>
              <p>Chọn từng cành hoa len và giấy gói, rồi xem bó hoa của bạn thành hình ngay tại xưởng.</p>
              <Link href="/dat-theo-yeu-cau" className="decorex-home-cta btn-plum-solid">
                Vào xưởng tự mix <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </div>
            <Link href="/dat-theo-yeu-cau" className="decorex-home-feature-photo decorex-home-reveal" aria-label="Mở xưởng tự mix bó hoa">
              <img src="/images/design/step-wrap.webp" alt="Bó hoa len được gói và buộc nơ bằng tay" loading="lazy" />
            </Link>
          </div>
        </section>

        <section className="decorex-home-chapter" aria-labelledby="home-collection-title">
          <div className="decorex-home-chapter-title decorex-home-reveal">
            <h2 id="home-collection-title" className="decorex-home-heading">Chọn một món quà len</h2>
            <Link href="/san-pham" className="decorex-home-text-link">Xem cửa hàng <ArrowRight aria-hidden="true" size={17} /></Link>
          </div>
          <div className="liquid-glass-card decorex-home-collections">
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-6 lg:grid-cols-4">
              {CATEGORIES.map((category) => (
                <Link key={category.id} href={`/san-pham?danh-muc=${category.slug}`} className="decorex-home-photo-link decorex-home-reveal">
                  <div className="decorex-home-card-photo">
                    <img src={category.image} alt="" loading="lazy" />
                  </div>
                  <h3>{category.shortName}</h3>
                  <p>Từ {formatVND(category.priceFrom)}</p>
                </Link>
              ))}
            </div>
            <div className="decorex-home-occasions">
              <h3 className="font-display text-2xl font-bold">Quà theo dịp</h3>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map(({ label, value }) => (
                  <Link key={value} href={`/san-pham?dip=${encodeURIComponent(value)}`} className="decorex-home-occasion">{label}</Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="decorex-home-feature decorex-home-feature-story" aria-labelledby="home-story-title">
          <div className="decorex-home-feature-inner">
            <div className="decorex-home-reveal liquid-glass-card decorex-home-feature-copy">
              <h2 id="home-story-title" className="decorex-home-heading">Chuyện của DecoreX</h2>
              <p>Từ cuộn sợi đầu tiên đến chiếc nơ cuối cùng, mỗi món quà đều được làm và gói bằng tay.</p>
              <Link href="/cau-chuyen" className="decorex-home-cta btn-plum-solid">
                Đọc chuyện của tiệm <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </div>
          </div>
        </section>

        <section className="decorex-home-chapter" aria-labelledby="home-notes-title">
          <div className="decorex-home-chapter-title decorex-home-reveal">
            <h2 id="home-notes-title" className="decorex-home-heading">Nhật ký DecoreX</h2>
            <Link href="/goc-dan-moc" className="decorex-home-text-link">Đọc tất cả bài viết <ArrowRight aria-hidden="true" size={17} /></Link>
          </div>
          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            {BLOG_POSTS.slice(0, 3).map((post) => (
              <Link key={post.id} href={`/goc-dan-moc/${post.slug}`} className="decorex-home-photo-link decorex-home-reveal liquid-glass-card p-4">
                <div className="decorex-home-card-photo"><img src={post.image} alt="" loading="lazy" /></div>
                <p>{post.category}</p>
                <h3>{post.title}</h3>
              </Link>
            ))}
          </div>
        </section>

        <section className="decorex-home-chapter decorex-home-testimonials" aria-labelledby="home-testimonials-title">
          <h2 id="home-testimonials-title" className="decorex-home-heading decorex-home-reveal">Lời nhắn gửi về tiệm</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.slice(0, 3).map((review) => (
              <figure key={review.id} className="decorex-home-reveal liquid-glass-card p-5 sm:p-7">
                <blockquote className="text-sm leading-relaxed">{review.comment}</blockquote>
                <figcaption className="mt-4 font-display text-xl font-bold">{review.customerName}</figcaption>
              </figure>
            ))}
          </div>
          <div className="decorex-home-occasions justify-between">
            <p className="inline-flex items-center gap-2"><Gift aria-hidden="true" size={18} /> Thiệp viết tay miễn phí</p>
            <p className="inline-flex items-center gap-2"><Truck aria-hidden="true" size={18} /> Giao hàng toàn quốc</p>
            <Link href="/ho-tro" className="decorex-home-text-link">Thông tin mua hàng <ArrowRight aria-hidden="true" size={17} /></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
