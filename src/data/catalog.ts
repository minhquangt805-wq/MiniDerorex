/**
 * =====================================================================
 * DỮ LIỆU GỐC WEBSITE DECOREX (ĐỒNG BỘ TỪ FILE EXCEL 240 SẢN PHẨM)
 * =====================================================================
 * - 240 sản phẩm thật + 2.807 phân loại có giá xác nhận từ DecoreX_240_san_pham.xlsx
 * - 209 sản phẩm có ảnh thật (496 file WebP đã tăng nét tại public/images/decorex/enhanced/)
 * - Muốn cập nhật thêm sản phẩm mới từ Excel: chạy `node data-import/sync_decorex.mjs`
 */

import rawDecorexProducts from "./decorexProducts.json";
import { hasValidProductImage } from "@/lib/productImages";

export interface SiteConfig {
  brandName: string;
  tagline: string;
  hotline: string;
  zalo: string;
  email: string;
  address: string;
  workingHours: string;
  customBouquetDepositPercent: number;
  standardShippingFee: number;
  expressShippingFee: number;
}

export interface HeroSlide {
  id: string;
  number: string;
  watermark: string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  spotlightProductId: string;
  tabTitle: string;
  tabSubtitle: string;
  accentNote: string;
}

export interface Category {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  description: string;
  image: string;
  priceFrom: number;
}

export interface YarnColor {
  id: string;
  name: string;
  hex: string;
}

export interface PackagingOption {
  label: string;
  extraPrice: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  stock: number;
  image?: string;
  imageIsReference?: boolean;
  imageFocus?: number[];
}

export const MAX_ORDER_LINE_QUANTITY = 99;

export function productStockLabel(inStock: boolean, stock: number): string {
  if (!inStock) return "Hết hàng";
  return stock > 0 ? `Còn ${stock.toLocaleString("vi-VN")} sản phẩm` : "Nhận làm theo đơn";
}

export function getComparableOriginalPrice(product: Product): number | null {
  // The catalog stores one original price per product, with no per-variant history.
  return product.price === product.maxPrice &&
    product.originalPrice !== null &&
    product.originalPrice > product.price
    ? product.originalPrice
    : null;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  slug: string;
  categoryId: string;
  supplier: string;
  sourceItemId?: string;
  sourceUrl?: string;
  price: number;
  maxPrice: number;
  originalPrice: number | null;
  badge: string | null;
  rating: number;
  reviewCount: number;
  soldCount: number;
  colors: string[];
  sizeGroup: "mini" | "co-nho" | "bo-vua" | "bo-lon";
  sizeLabel: string;
  occasions: string[];
  inStock: boolean;
  totalStock: number;
  hasRealImage: boolean;
  leadTimeNote: string;
  image: string;
  cardImage?: string;
  gallery: string[];
  imageQuality?: "hd" | "high" | "enhanced" | "thumbnail" | "missing";
  imageWidth?: number;
  imageHeight?: number;
  nativeImageWidth?: number;
  nativeImageHeight?: number;
  shortDescription: string;
  material: string;
  careTips: string[];
  variants: ProductVariant[];
  packagingOptions: PackagingOption[];
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  publishedAt: string;
  author: string;
  readTime: string;
  tags: string[];
  image: string;
  excerpt: string;
  paragraphs: string[];
  relatedProductIds: string[];
}

export interface Testimonial {
  id: string;
  customerName: string;
  location: string;
  productBought: string;
  rating: number;
  comment: string;
}

export const SITE_CONFIG: SiteConfig = {
  brandName: "DecoreX",
  tagline: "Hoa Len & Quà Tặng Thủ Công Tinh Tế",
  hotline: "0349 723 296",
  zalo: "https://zalo.me/0349723296",
  email: "trinhngocanh2611@gmail.com",
  address: "Số 9A, ngách 37, ngõ 460 Khương Đình, phường Khương Đình, Hà Nội",
  workingHours: "08:30 – 21:30 (Tất cả các ngày trong tuần)",
  customBouquetDepositPercent: 30,
  standardShippingFee: 25000,
  expressShippingFee: 45000,
};

const DEFAULT_CARE_TIPS = [
  "Dùng cọ mềm hoặc máy sấy chế độ gió mát phủi bụi nhẹ định kỳ để cánh hoa luôn căng dáng.",
  "Với móc khóa len và thú bông len, ngâm nhẹ trong nước mát pha dầu gội dịu nhẹ 5 phút rồi bóp nhẹ — không vò xoắn mạnh.",
  "Phơi tự nhiên nơi thoáng gió, tránh nắng gắt trực tiếp để sợi Milk Cotton giữ màu mềm mịn bền lâu.",
];

export const PRODUCTS: Product[] = (
  rawDecorexProducts as Omit<Product, "careTips">[]
).map((p) => ({
  ...p,
  careTips: DEFAULT_CARE_TIPS,
}));

/**
 * Storefront-visible products with verified valid images.
 * Products missing a photo are temporarily hidden from Home / Shop / Search and
 * automatically re-appear at top priority as soon as their Studio HD image is generated.
 */
export const VISIBLE_PRODUCTS: Product[] = PRODUCTS.filter(hasValidProductImage);

export const TOTAL_VARIANTS: number = VISIBLE_PRODUCTS.reduce(
  (sum, p) => sum + p.variants.length,
  0
);

export const SUPPLIERS: string[] = Array.from(
  new Set(VISIBLE_PRODUCTS.map((p) => p.supplier))
);

/**
 * 8 DANH MỤC THẬT ĐỒNG BỘ TỪ FILE DECOREX (240 SẢN PHẨM)
 */
export const CATEGORIES: Category[] = [
  {
    id: "bouquet",
    name: "Bó Hoa Len Thủ Công",
    shortName: "Bó hoa len",
    slug: "bouquet",
    description:
      "99+ mẫu bó hoa hồng tai thỏ, hoa tulip, hướng dương, lưu ly đan móc tỉ mỉ — bền đẹp theo năm tháng.",
    image: "/images/hero/slide-1-tulip-bouquet.jpg",
    priceFrom: 35000,
  },
  {
    id: "mini",
    name: "Hoa Mini & Chậu Để Bàn",
    shortName: "Hoa để bàn",
    slug: "mini",
    description:
      "Chậu hoa tulip, hướng dương, hoa cúc len mini trang trí góc học tập, bàn làm việc và taplo xe.",
    image: "/images/products/sunflower-pot.jpg",
    priceFrom: 25000,
  },
  {
    id: "key",
    name: "Móc Khóa Len Handmade",
    shortName: "Móc khóa len",
    slug: "key",
    description:
      "Móc khóa thú bông mini, hoa cúc, móc khóa Giáng sinh & đồ ăn dễ thương treo chìa khóa, balo.",
    image: "/images/hero/slide-3-keychains.jpg",
    priceFrom: 15000,
  },
  {
    id: "grad",
    name: "Hoa Tốt Nghiệp & Gấu Cử Nhân",
    shortName: "Hoa tốt nghiệp",
    slug: "grad",
    description:
      "Bó hoa hướng dương, bó hoa len kèm gấu tốt nghiệp chụp ảnh cực nổi bật và giữ kỷ niệm mãi mãi.",
    image: "/images/hero/slide-2-sunflower-grad.jpg",
    priceFrom: 95000,
  },
  {
    id: "gifts",
    name: "Hộp & Set Quà Tặng",
    shortName: "Set quà tặng",
    slug: "gifts",
    description:
      "Hộp quà len nhiều món kèm đèn LED đom đóm, túi xách quà và thiệp viết tay cho dịp 8/3, 20/10, sinh nhật.",
    image: "/images/hero/slide-4-gift-box.jpg",
    priceFrom: 80000,
  },
  {
    id: "plush",
    name: "Thú Bông Len (Amigurumi)",
    shortName: "Thú bông len",
    slug: "plush",
    description:
      "Thú bông len móc tay êm ái: gấu ôm tim, heo ôm hoa, thỏ len mềm mịn làm quà tặng cực cưng.",
    image: "/images/products/bear-amigurumi.jpg",
    priceFrom: 75000,
  },
  {
    id: "otherflower",
    name: "Hoa Sáp & Hoa Nghệ Thuật",
    shortName: "Hoa sáp thơm",
    slug: "otherflower",
    description:
      "Bó hoa hồng sáp thơm cao cấp phối giấy gói sang trọng, lưu hương dịu nhẹ làm quà tặng dịp lễ.",
    image: "/images/products/rose-bouquet.jpg",
    priceFrom: 89000,
  },
  {
    id: "supplies",
    name: "Nguyên Liệu & DIY Tự Móc",
    shortName: "DIY & Nguyên liệu",
    slug: "supplies",
    description:
      "Combo len sợi, kẽm cành, bông nhồi và bộ kit tự móc hoa hướng dương, hoa tulip ngay tại nhà.",
    image: "/images/story-craft.jpg",
    priceFrom: 5000,
  },
];

export const VISIBLE_CATEGORIES: Category[] = CATEGORIES.filter((cat) =>
  VISIBLE_PRODUCTS.some((p) => p.categoryId === cat.id)
);

// Pick 4 real featured DecoreX spotlight items, preferring Studio HD covers first
const pickSpotlight = (categoryId: string, fallbackIndex: number): Product =>
  VISIBLE_PRODUCTS.find(
    (p) =>
      p.categoryId === categoryId && p.image.includes("/images/decorex/hd/")
  ) ||
  VISIBLE_PRODUCTS.find((p) => p.categoryId === categoryId) ||
  VISIBLE_PRODUCTS[fallbackIndex] ||
  PRODUCTS[fallbackIndex];

const spotlightBouquet = pickSpotlight("bouquet", 0);
const spotlightGrad = pickSpotlight("grad", 1);
const spotlightKey = pickSpotlight("key", 2);
const spotlightGift = pickSpotlight("gifts", 3);

/**
 * 4 SLIDE BANNER TRƯỢT ĐẦU TRANG DECOREX
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-decorex-bouquet",
    number: "01",
    watermark: "DecoreX",
    badge: `${VISIBLE_PRODUCTS.length} Mẫu Hoa Len & Quà Tặng Thủ Công`,
    title: "Những Đóa Hoa Len Không Bao Giờ Tàn",
    subtitle: `Tuyển tập ${VISIBLE_PRODUCTS.length} mẫu hoa len thủ công, móc khóa len và hộp quà tặng cùng ${TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại màu sắc & kích cỡ tại DecoreX — tỉ mỉ từng mũi sợi, tặng kèm thiệp viết tay.`,
    image: "/images/hero/slide-1-tulip-bouquet.jpg",
    imageAlt: "Bộ sưu tập bó hoa tulip và hoa hồng len thủ công DecoreX",
    ctaLabel: `Khám phá ${VISIBLE_PRODUCTS.length} sản phẩm`,
    ctaHref: "/san-pham",
    secondaryLabel: "Tự mix bó hoa",
    secondaryHref: "/tu-mix-hoa",
    spotlightProductId: spotlightBouquet.id,
    tabTitle: "Bó Hoa Len DecoreX",
    tabSubtitle: "Đan móc tỉ mỉ • 90+ mẫu",
    accentNote: "Bộ sưu tập bán chạy nhất",
  },
  {
    id: "slide-decorex-grad",
    number: "02",
    watermark: "Tốt Nghiệp",
    badge: "Mùa Tốt Nghiệp & Kỷ Niệm",
    title: "Rạng Rỡ Hoa Hướng Dương & Gấu Cử Nhân",
    subtitle:
      "23+ mẫu bó hoa tốt nghiệp phối cúc họa mi kèm gấu cử nhân móc len — nổi bật dưới nắng, chụp hình cực đẹp và lưu giữ trọn đời.",
    image: "/images/hero/slide-2-sunflower-grad.jpg",
    imageAlt: "Bó hoa hướng dương len tốt nghiệp DecoreX",
    ctaLabel: "Xem hoa tốt nghiệp",
    ctaHref: "/san-pham?danh-muc=grad",
    secondaryLabel: "Tự mix bó hoa",
    secondaryHref: "/dat-theo-yeu-cau",
    spotlightProductId: spotlightGrad.id,
    tabTitle: "Hoa Tốt Nghiệp",
    tabSubtitle: "Kèm gấu cử nhân & thiệp",
    accentNote: "Hỗ trợ giao hỏa tốc 2h",
  },
  {
    id: "slide-decorex-key",
    number: "03",
    watermark: "Nhỏ Xinh",
    badge: "Móc Khóa & Hoa Mini Để Bàn",
    title: "Móc Khóa Len & Chậu Hoa Nhỏ Xinh Bên Bạn",
    subtitle:
      "Hơn 70 mẫu móc khóa thú bông, hoa mini để bàn làm việc và trang trí balo — giá hạt dẻ chỉ từ 15.000₫, đa dạng hàng trăm phân loại màu.",
    image: "/images/hero/slide-3-keychains.jpg",
    imageAlt: "Bộ sưu tập móc khóa len và hoa mini để bàn DecoreX",
    ctaLabel: "Xem móc khóa & mini",
    ctaHref: "/san-pham?danh-muc=key",
    secondaryLabel: "Xem chậu để bàn",
    secondaryHref: "/san-pham?danh-muc=mini",
    spotlightProductId: spotlightKey.id,
    tabTitle: "Móc Khóa & Mini",
    tabSubtitle: "Chỉ từ 15.000₫ • 70+ mẫu",
    accentNote: "Quà tặng nhóm & bạn thân",
  },
  {
    id: "slide-decorex-studio",
    number: "04",
    watermark: "Mix Studio",
    badge: "Độc Quyền Tại DecoreX",
    title: "Xưởng Tự Mix Bó Hoa Như Bó Thật",
    subtitle:
      "Tự tay chọn 6 kiểu giấy gói thật, kéo thả từng nhành hoa len chụp thật vào bó, xem rõ giá từng cành và bật thử ánh đèn LED ban đêm ngay trong 1 phút.",
    image: "/images/hero/slide-4-gift-box.jpg",
    imageAlt: "Set hộp quà hoa linh lan và xưởng tự mix bó hoa thật DecoreX",
    ctaLabel: "Tự Mix Bó Hoa ngay",
    ctaHref: "/dat-theo-yeu-cau",
    secondaryLabel: "Xem hộp quà có sẵn",
    secondaryHref: "/san-pham?danh-muc=gifts",
    spotlightProductId: spotlightGift.id,
    tabTitle: "Xưởng Mix Bó Hoa",
    tabSubtitle: "Ghép ảnh hoa len thật",
    accentNote: "Trải nghiệm thiết kế mới",
  },
];

export const YARN_COLORS: YarnColor[] = [
  { id: "kem-sua", name: "Trắng kem sữa", hex: "#F5EFE6" },
  { id: "nau-be", name: "Nâu be mộc", hex: "#C9B39B" },
  { id: "hong-dat", name: "Hồng phấn đất", hex: "#E2B4B1" },
  { id: "vang-bo", name: "Vàng bơ ấm", hex: "#F2D785" },
  { id: "xanh-bo", name: "Xanh lá xô thơm", hex: "#A7B99E" },
  { id: "cam-dat", name: "Cam đất nung", hex: "#C98467" },
  { id: "do-ruou", name: "Đỏ rượu vang", hex: "#9E3B3B" },
  { id: "tim-pastel", name: "Tím pastel", hex: "#C5B4D3" },
];

export const SIZE_OPTIONS = [
  { id: "mini", label: "Mini / Móc khóa (5–9cm)" },
  { id: "co-nho", label: "Cỡ nhỏ / Để bàn (12–22cm)" },
  { id: "bo-vua", label: "Bó tiêu chuẩn (30–40cm)" },
  { id: "bo-lon", label: "Bó lớn cao cấp (45cm+)" },
] as const;

export const OCCASIONS = [
  "Tốt nghiệp",
  "Sinh nhật",
  "Kỷ niệm & Hẹn hò",
  "Ngày lễ 8/3 - 20/10",
  "Tự thưởng / Decor bàn",
] as const;

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-01",
    title:
      "Cách vệ sinh và bảo quản hoa len, móc khóa len DecoreX luôn sạch mới",
    slug: "cach-ve-sinh-va-bao-quan-hoa-len-moc-khoa-len",
    category: "Chăm sóc đồ len",
    publishedAt: "24 Tháng 11, 2026",
    author: "DecoreX Studio",
    readTime: "4 phút đọc",
    tags: ["Bảo Quản Đồ Len", "Hoa Tulip Len", "Móc Khóa Len"],
    image: "/images/hero/slide-1-tulip-bouquet.jpg",
    excerpt:
      "Đồ đan móc thủ công bằng sợi Milk Cotton rất bền, chỉ cần 3 bước chăm sóc nhẹ nhàng bằng gió mát và bọt dịu nhẹ để cánh hoa không xù lông hay mất dáng.",
    paragraphs: [
      "Khác với hoa tươi chỉ rực rỡ vài ngày ngắn ngủi, một bó hoa len hay chiếc móc khóa len thủ công tại DecoreX có thể đồng hành cùng người nhận suốt nhiều năm liền nếu được vệ sinh đúng cách.",
      "Với hoa len bó sẵn hoặc chậu hoa để bàn có lõi kẽm tạo dáng bên trong, bạn không nên nhúng trực tiếp cả bó vào nước. Hãy dùng cọ lông mềm quét nhẹ bụi bám ở kẽ cánh hoặc bật máy sấy ở chế độ gió mát cách hoa 20cm để thổi bay bụi định kỳ mỗi tháng.",
      "Riêng với móc khóa len cầm nắm hằng ngày, khi cần làm sạch bạn hãy tháo khoen kim loại, hòa tan một chút dầu gội em bé vào chậu nước mát, ngâm 5 phút và bóp nhẹ nhàng. Tuyệt đối tránh vò xoắn mạnh hay chà bằng bàn chải cứng, sau đó thấm nước bằng khăn bông khô và phơi nơi thoáng gió.",
    ],
    relatedProductIds: PRODUCTS.slice(0, 3).map((p) => p.id),
  },
  {
    id: "blog-02",
    title:
      "Gợi ý chọn bó hoa len ý nghĩa cho lễ tốt nghiệp và sinh nhật người thương",
    slug: "goi-y-chon-bo-hoa-len-y-nghia-cho-le-tot-nghiep",
    category: "Gợi ý quà tặng",
    publishedAt: "18 Tháng 11, 2026",
    author: "DecoreX Studio",
    readTime: "5 phút đọc",
    tags: ["Quà Tốt Nghiệp", "Hoa Hướng Dương", "Set Quà Tặng"],
    image: "/images/hero/slide-2-sunflower-grad.jpg",
    excerpt:
      "Lễ tốt nghiệp thường diễn ra ngoài trời nắng suốt nhiều giờ — một bó hoa hướng dương len phối cúc trắng kèm gấu cử nhân vừa rực rỡ khi chụp hình vừa lưu giữ được mãi về sau.",
    paragraphs: [
      "Mỗi loài hoa đan móc mang một thông điệp riêng dịu dàng. Nếu bạn đang chuẩn bị quà mừng tốt nghiệp cho bạn bè hay người thân, hoa hướng dương len là lựa chọn hàng đầu vì tượng trưng cho tương lai rực rỡ và sự bền bỉ.",
      "Với dịp sinh nhật hoặc kỷ niệm hẹn hò, những bó hoa hồng tai thỏ Bunny, tulip kem hồng hay set hộp quà có đèn LED lại tạo cảm giác tinh tế, ấm áp và cực kỳ ăn ảnh.",
      "Ngoài các mẫu có sẵn trong kho 240 sản phẩm, bạn còn có thể vào Xưởng Tự Mix Bó Hoa của DecoreX để tự chọn từng cành hoa len thật và loại giấy gói theo đúng gu người nhận.",
    ],
    relatedProductIds: PRODUCTS.filter((p) => p.categoryId === "grad")
      .slice(0, 3)
      .map((p) => p.id),
  },
  {
    id: "blog-03",
    title: "Móc khóa len handmade & chậu hoa mini: Quà nhỏ xinh ai cũng mê",
    slug: "moc-khoa-len-handmade-mon-qua-nho-xinh",
    category: "Câu chuyện thủ công",
    publishedAt: "10 Tháng 11, 2026",
    author: "DecoreX Studio",
    readTime: "3 phút đọc",
    tags: ["Móc Khóa Len", "Amigurumi", "Quà Tặng"],
    image: "/images/hero/slide-3-keychains.jpg",
    excerpt:
      "Chỉ từ 15.000₫–55.000₫ nhưng mỗi chú thỏ ôm hoa, bé gấu hay chậu hoa tulip để bàn đều chứa đựng hàng trăm mũi móc chặt tay và tâm huyết của người thợ.",
    paragraphs: [
      "Ưu điểm của móc khóa đan móc thủ công là trọng lượng siêu nhẹ, mềm êm khi bỏ trong túi hoặc treo chìa khóa xe mà không gây trầy xước, đồng thời có rất nhiều phân loại màu để chọn làm quà đôi hoặc quà tặng nhóm.",
      "Đặt thêm một chậu hoa len mini trên góc bàn làm việc hay taplo xe còn giúp không gian mỗi ngày dịu mắt và ấm cúng hơn hẳn.",
    ],
    relatedProductIds: PRODUCTS.filter((p) => p.categoryId === "key")
      .slice(0, 3)
      .map((p) => p.id),
  },
  {
    id: "blog-04",
    title:
      "Bí quyết tự phối bó hoa len trong Xưởng Mix DecoreX đẹp như florist chuyên nghiệp",
    slug: "bi-quyet-tu-phoi-bo-hoa-len-dep-nhu-florist",
    category: "Decor & Phối mẫu",
    publishedAt: "02 Tháng 11, 2026",
    author: "DecoreX Studio",
    readTime: "4 phút đọc",
    tags: ["Xưởng Mix Hoa", "Hoa Để Bàn", "Set Quà Tặng"],
    image: "/images/hero/slide-4-gift-box.jpg",
    excerpt:
      "Công thức vàng 3 tầng từ DecoreX: 2–3 nhành lá khuynh diệp tạo khung phía sau, 3–7 bông hoa chính ở tâm bó và 1 bé thú len mini kèm đèn LED đom đóm tạo điểm nhấn.",
    paragraphs: [
      "Khi tự mix bó hoa trên Xưởng Mix DecoreX, bạn nên bắt đầu bằng việc chọn màu giấy gói đối lập nhẹ với màu hoa: hoa trắng kem và vàng bơ cực nổi trên giấy Kraft Mộc hoặc giấy Xanh Xô Thơm, còn hoa hồng phấn và đỏ trầm lại tỏa sáng trên giấy Lụa Kem Sữa.",
      "Đừng quên thử nút 'Ánh Đèn Tối' để ngắm hiệu ứng dây đèn LED đom đóm lấp lánh trên các cánh hoa len trước khi đặt hàng nhé!",
    ],
    relatedProductIds: PRODUCTS.filter((p) => p.categoryId === "gifts")
      .slice(0, 3)
      .map((p) => p.id),
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "rv-01",
    customerName: "Khánh Linh",
    location: "Quận 3, TP.HCM",
    productBought: "Bó hoa len kèm gấu tốt nghiệp",
    rating: 5,
    comment:
      "Mình đặt gấp trước lễ tốt nghiệp của em gái 1 ngày mà DecoreX vẫn hỗ trợ giao hỏa tốc kịp giờ. Bó hoa ngoài đời mũi móc đều tăm tắp, giấy gói màu kem nhã nhặn chụp ảnh lên siêu xinh!",
  },
  {
    id: "rv-02",
    customerName: "Hoàng Nam",
    location: "Cầu Giấy, Hà Nội",
    productBought: "Bó hồng len tai thỏ Bunny",
    rating: 5,
    comment:
      "Kho mẫu cực nhiều phân loại để chọn, đóng gói hộp cứng kỹ càng ship ra Hà Nội vẫn vuông vức. Bạn gái mình thích mê tai thỏ Bunny với dây đèn LED ấm áp!",
  },
  {
    id: "rv-03",
    customerName: "Thanh Thảo",
    location: "Hải Châu, Đà Nẵng",
    productBought: "Bó hoa tự thiết kế trên Xưởng Mix DecoreX",
    rating: 5,
    comment:
      "Mê tính năng tự mix bó hoa thật quá trời! Tự chọn giấy gói rồi ghép từng cành tulip, gắn thêm bé thỏ mini nhìn như bó hoa thật ngoài đời mà thấy rõ giá từng cành luôn, nhận hàng giống y thiết kế.",
  },
];

export const VN_PROVINCES: Record<string, string[]> = {
  "TP. Hồ Chí Minh": [
    "Quận 1",
    "Quận 3",
    "Quận Bình Thạnh",
    "Quận Phú Nhuận",
    "Quận Tân Bình",
    "Quận 7",
    "TP. Thủ Đức",
    "Quận Gò Vấp",
  ],
  "Hà Nội": [
    "Quận Hoàn Kiếm",
    "Quận Ba Đình",
    "Quận Cầu Giấy",
    "Quận Đống Đa",
    "Quận Hai Bà Trưng",
    "Quận Thanh Xuân",
    "Quận Tây Hồ",
  ],
  "Đà Nẵng": [
    "Quận Hải Châu",
    "Quận Thanh Khê",
    "Quận Sơn Trà",
    "Quận Ngũ Hành Sơn",
    "Quận Cẩm Lệ",
  ],
  "Cần Thơ": ["Quận Ninh Kiều", "Quận Bình Thủy", "Quận Cái Răng"],
  "Hải Phòng": ["Quận Hồng Bàng", "Quận Ngô Quyền", "Quận Lê Chân"],
  "Tỉnh / Thành phố khác": ["Thành phố / Huyện trung tâm"],
};

export const COUPONS: Record<
  string,
  { type: "percent"; value: number; label: string }
> = {
  DECOREX10: { type: "percent", value: 10, label: "Giảm 10% chào bạn mới DecoreX" },
  MOI10: { type: "percent", value: 10, label: "Giảm 10% đơn hàng chào bạn mới" },
};

export function formatVND(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))}đ`;
}

export function formatPriceRange(min: number, max?: number): string {
  if (!max || max <= min) return formatVND(min);
  return `${formatVND(min)} – ${formatVND(max)}`;
}

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getColorById(id: string): YarnColor | undefined {
  return YARN_COLORS.find((c) => c.id === id);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
