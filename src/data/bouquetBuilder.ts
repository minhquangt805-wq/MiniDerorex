/**
 * =====================================================================
 * DỮ LIỆU XƯỞNG TỰ MIX BÓ HOA LEN ẢNH THẬT DECOREX (7 DÁNG GIẤY GÓI)
 * =====================================================================
 * Toàn bộ ảnh tách nền thật chất lượng cao (.png) nằm trong: public/images/builder/
 * Gồm 3 mẫu phễu chữ V cổ điển + 4 dáng silhouette hoàn toàn mới:
 * - Giấy Lụa Xòe Hàn Quốc (xòe rộng -35°..+35°)
 * - Lưới Tuyết Voan Bồng (voan trắng bồng xòe -35°..+35°)
 * - Giấy Báo Vintage (gấp chéo lệch tầng + dây thừng gai)
 * - Túi Hoa Để Bàn (túi kraft đứng thẳng 0° có quai xách & nơ)
 */

export type StemCategory = "main" | "filler" | "charm";

export type WrapSilhouette =
  | "classic-cone"
  | "korean-fan"
  | "snow-tulle"
  | "vintage-asym"
  | "standing-tote";

export interface WrapSlotConfig {
  silhouette: WrapSilhouette;
  /** Góc xoay tổng thể của bó trên bàn (-30deg cho bó nằm chéo, 0deg cho túi đứng thẳng) */
  defaultTiltDeg: number;
  /** Góc xòe tối đa cho từng cành hoa theo dáng giấy */
  maxFanDeg: number;
  /** Độ rộng ngang vùng cắm hoa (%) */
  xSpan: number;
  /** Chiều cao cắm hoa hàng trên, hàng trước, lá, hoa phụ, charm (%) */
  yTop: number;
  yFront: number;
  yFoliage: number;
  yFiller: number;
  yCharm: number;
  /** Tâm hội tụ cuống hoa bên trong nơ/miệng túi */
  pivotX: number;
  pivotY: number;
  /** Hệ số nghiêng tự nhiên theo trục tâm */
  rotDamping: number;
  /** Vùng cắt Layer 2 giữ toàn bộ cuống hoa gọn bên trong lớp giấy trước */
  clipPath: string;
  /** Tọa độ tương ứng (0..1) cho kết xuất ảnh PNG 1440×1440 */
  canvasClipPoints: [number, number][];
  /** Hai nhành lá khuynh diệp đệm nền tự nhiên theo dáng giấy */
  cushionLeaves: Array<{
    key: string;
    x: number;
    y: number;
    rotation: number;
    scale: number;
    flipX: boolean;
    zIndex: number;
  }>;
  /** Tâm vùng bóng tối chiều sâu trong lòng giấy/túi */
  pocketShadowBg: string;
  /** Dải bóng tiếp xúc ở mép giấy trước */
  lipShadowBg: string;
}

export interface WrappingPaper {
  id: string;
  name: string;
  price: number;
  description: string;
  outerColor: string;
  innerColor: string;
  backImage: string;
  frontImage: string;
  thumbImage: string;
  slotConfig: WrapSlotConfig;
}

export interface BouquetAddon {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface FlowerStemItem {
  id: string;
  name: string;
  shortName: string;
  category: StemCategory;
  price: number;
  unitLabel: string;
  colorTag: string;
  imageUrl: string;
  defaultScale: number;
  /** Width percentage relative to bouquet stage for realistic scale */
  widthPct: number;
}

export interface PlacedStem {
  uid: string;
  stemId: string;
  /** Horizontal center inside stage as percentage (18 to 82) */
  x: number;
  /** Vertical anchor of flower bloom as percentage (10 to 48) */
  y: number;
  /** Rotation in degrees (-42 to 42) */
  rotation: number;
  /** Scale multiplier (0.72 to 1.32) */
  scale: number;
  /** Layer depth (higher renders closer to viewer) */
  zIndex: number;
  /** Optional horizontal mirror so leaves/stems fan naturally left vs right */
  flipX?: boolean;
}

export interface BouquetPreset {
  id: string;
  name: string;
  subtitle: string;
  thumbnail: string;
  paperId: string;
  addonIds: string[];
  stems: Omit<PlacedStem, "uid">[];
}

const CLASSIC_CONE_SLOTS: WrapSlotConfig = {
  silhouette: "classic-cone",
  defaultTiltDeg: -28,
  maxFanDeg: 28,
  xSpan: 31,
  yTop: 18,
  yFront: 30,
  yFoliage: 24,
  yFiller: 34,
  yCharm: 32,
  pivotX: 50,
  pivotY: 66,
  rotDamping: 0.94,
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% 45%, 65% 47%, 57% 60%, 50% 69%, 43% 60%, 35% 47%, 0% 45%)",
  canvasClipPoints: [
    [0, 0],
    [1, 0],
    [1, 0.45],
    [0.65, 0.47],
    [0.57, 0.6],
    [0.5, 0.69],
    [0.43, 0.6],
    [0.35, 0.47],
    [0, 0.45],
  ],
  cushionLeaves: [
    { key: "cushion-c", x: 51, y: 18, rotation: 5, scale: 0.86, flipX: false, zIndex: 6 },
    { key: "cushion-l", x: 35, y: 27, rotation: -22, scale: 0.94, flipX: false, zIndex: 8 },
    { key: "cushion-r", x: 65, y: 27, rotation: 22, scale: 0.94, flipX: true, zIndex: 9 },
  ],
  pocketShadowBg:
    "radial-gradient(ellipse 36% 28% at 50% 45%, rgba(44,20,10,0.48) 0%, rgba(56,26,14,0.24) 52%, rgba(56,26,14,0) 100%)",
  lipShadowBg:
    "linear-gradient(180deg, rgba(44,20,10,0) 34%, rgba(44,20,10,0.24) 48%, rgba(44,20,10,0.42) 64%)",
};

const KOREAN_FAN_SLOTS: WrapSlotConfig = {
  silhouette: "korean-fan",
  defaultTiltDeg: -28,
  maxFanDeg: 34,
  xSpan: 41,
  yTop: 16,
  yFront: 27,
  yFoliage: 22,
  yFiller: 31,
  yCharm: 28,
  pivotX: 50,
  pivotY: 57,
  rotDamping: 1.02,
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% 40%, 80% 45%, 60% 56%, 50% 59%, 40% 56%, 20% 45%, 0% 40%)",
  canvasClipPoints: [
    [0, 0],
    [1, 0],
    [1, 0.4],
    [0.8, 0.45],
    [0.6, 0.56],
    [0.5, 0.59],
    [0.4, 0.56],
    [0.2, 0.45],
    [0, 0.4],
  ],
  cushionLeaves: [
    { key: "cushion-c", x: 52, y: 15, rotation: 7, scale: 0.88, flipX: false, zIndex: 6 },
    { key: "cushion-l", x: 31, y: 25, rotation: -26, scale: 0.96, flipX: false, zIndex: 8 },
    { key: "cushion-r", x: 69, y: 25, rotation: 26, scale: 0.96, flipX: true, zIndex: 9 },
  ],
  pocketShadowBg:
    "radial-gradient(ellipse 42% 28% at 50% 36%, rgba(48,22,12,0.42) 0%, rgba(58,28,16,0.20) 54%, rgba(58,28,16,0) 100%)",
  lipShadowBg:
    "linear-gradient(180deg, rgba(46,22,12,0) 28%, rgba(46,22,12,0.22) 42%, rgba(46,22,12,0.38) 56%)",
};

const SNOW_TULLE_SLOTS: WrapSlotConfig = {
  silhouette: "snow-tulle",
  defaultTiltDeg: -28,
  maxFanDeg: 32,
  xSpan: 39,
  yTop: 12,
  yFront: 22,
  yFoliage: 18,
  yFiller: 25,
  yCharm: 22,
  pivotX: 50,
  pivotY: 50,
  rotDamping: 1.0,
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% 34%, 66% 35%, 59% 47%, 50% 60%, 41% 47%, 34% 35%, 0% 34%)",
  canvasClipPoints: [
    [0, 0],
    [1, 0],
    [1, 0.34],
    [0.66, 0.35],
    [0.59, 0.47],
    [0.5, 0.6],
    [0.41, 0.47],
    [0.34, 0.35],
    [0, 0.34],
  ],
  cushionLeaves: [
    { key: "cushion-c", x: 51, y: 12, rotation: 5, scale: 0.84, flipX: false, zIndex: 6 },
    { key: "cushion-l", x: 33, y: 20, rotation: -24, scale: 0.92, flipX: false, zIndex: 8 },
    { key: "cushion-r", x: 67, y: 20, rotation: 24, scale: 0.92, flipX: true, zIndex: 9 },
  ],
  pocketShadowBg:
    "radial-gradient(ellipse 32% 22% at 50% 28%, rgba(52,24,36,0.40) 0%, rgba(58,28,40,0.18) 54%, rgba(58,28,40,0) 100%)",
  lipShadowBg:
    "linear-gradient(180deg, rgba(52,24,36,0) 22%, rgba(52,24,36,0.20) 35%, rgba(52,24,36,0.34) 48%)",
};

const VINTAGE_ASYM_SLOTS: WrapSlotConfig = {
  silhouette: "vintage-asym",
  defaultTiltDeg: -28,
  maxFanDeg: 26,
  xSpan: 30,
  yTop: 15,
  yFront: 26,
  yFoliage: 20,
  yFiller: 29,
  yCharm: 26,
  pivotX: 50,
  pivotY: 69,
  rotDamping: 0.9,
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% 36%, 65% 37%, 60% 58%, 55% 74%, 45% 74%, 40% 58%, 35% 37%, 0% 36%)",
  canvasClipPoints: [
    [0, 0],
    [1, 0],
    [1, 0.36],
    [0.65, 0.37],
    [0.6, 0.58],
    [0.55, 0.74],
    [0.45, 0.74],
    [0.4, 0.58],
    [0.35, 0.37],
    [0, 0.36],
  ],
  cushionLeaves: [
    { key: "cushion-l", x: 37, y: 22, rotation: -20, scale: 0.9, flipX: false, zIndex: 8 },
    { key: "cushion-r", x: 63, y: 22, rotation: 19, scale: 0.9, flipX: true, zIndex: 9 },
  ],
  pocketShadowBg:
    "radial-gradient(ellipse 30% 22% at 50% 32%, rgba(40,22,10,0.46) 0%, rgba(44,26,12,0.22) 55%, rgba(44,26,12,0) 100%)",
  lipShadowBg:
    "linear-gradient(180deg, rgba(40,22,10,0) 26%, rgba(40,22,10,0.24) 40%, rgba(40,22,10,0.38) 55%)",
};

const STANDING_TOTE_SLOTS: WrapSlotConfig = {
  silhouette: "standing-tote",
  defaultTiltDeg: 0,
  maxFanDeg: 10,
  xSpan: 30,
  yTop: 19,
  yFront: 30,
  yFoliage: 25,
  yFiller: 34,
  yCharm: 31,
  pivotX: 50,
  pivotY: 92,
  rotDamping: 0.4,
  clipPath:
    "polygon(0% 0%, 100% 0%, 100% 52%, 68% 52%, 65% 74%, 35% 74%, 32% 52%, 0% 52%)",
  canvasClipPoints: [
    [0, 0],
    [1, 0],
    [1, 0.52],
    [0.68, 0.52],
    [0.65, 0.74],
    [0.35, 0.74],
    [0.32, 0.52],
    [0, 0.52],
  ],
  cushionLeaves: [
    { key: "cushion-l", x: 36, y: 28, rotation: -8, scale: 0.88, flipX: false, zIndex: 8 },
    { key: "cushion-r", x: 64, y: 28, rotation: 8, scale: 0.88, flipX: true, zIndex: 9 },
  ],
  pocketShadowBg:
    "radial-gradient(ellipse 34% 14% at 50% 50%, rgba(42,20,10,0.40) 0%, rgba(42,20,10,0.18) 58%, rgba(42,20,10,0) 100%)",
  lipShadowBg: "none",
};

export const WRAPPING_PAPERS: WrappingPaper[] = [
  // 3 MẪU PHỄU CHỮ V CỔ ĐIỂN (GIỮ NGUYÊN)
  {
    id: "kraft-moc",
    name: "Giấy Kraft Mộc",
    price: 15000,
    description: "Giấy kraft nâu mộc phối lót lụa kem & nơ satin",
    outerColor: "#C19B74",
    innerColor: "#F5EEE2",
    backImage: "/images/builder/wrap-kraft-moc-back.png",
    frontImage: "/images/builder/wrap-kraft-moc-front.png",
    thumbImage: "/images/builder/wrap-kraft-moc-thumb.png",
    slotConfig: CLASSIC_CONE_SLOTS,
  },
  {
    id: "lua-kem-sua",
    name: "Giấy Lụa Kem Sữa",
    price: 20000,
    description: "Trắng kem thanh lịch kiểu Hàn Quốc, cực hợp hoa pastel",
    outerColor: "#EFE6D8",
    innerColor: "#FFFDF9",
    backImage: "/images/builder/wrap-lua-kem-sua-back.png",
    frontImage: "/images/builder/wrap-lua-kem-sua-front.png",
    thumbImage: "/images/builder/wrap-lua-kem-sua-thumb.png",
    slotConfig: CLASSIC_CONE_SLOTS,
  },
  {
    id: "hong-phan-dat",
    name: "Giấy Hồng Phấn Đất",
    price: 20000,
    description: "Hồng phấn trầm dịu dàng cho dịp sinh nhật, 8/3 & 20/10",
    outerColor: "#CFA19E",
    innerColor: "#F8ECEA",
    backImage: "/images/builder/wrap-hong-phan-dat-back.png",
    frontImage: "/images/builder/wrap-hong-phan-dat-front.png",
    thumbImage: "/images/builder/wrap-hong-phan-dat-thumb.png",
    slotConfig: CLASSIC_CONE_SLOTS,
  },

  // 4 DÁNG GIẤY GÓI SILHOUETTE MỚI HOÀN TOÀN
  {
    id: "lua-xoe-han-quoc",
    name: "Giấy Lụa Xòe Hàn Quốc",
    price: 25000,
    description: "Dáng xòe cánh quạt kem hồng bồng bềnh, thắt nơ lụa dài",
    outerColor: "#EED0BE",
    innerColor: "#FFF4EC",
    backImage: "/images/builder/wrap-lua-xoe-han-quoc-back.png",
    frontImage: "/images/builder/wrap-lua-xoe-han-quoc-front.png",
    thumbImage: "/images/builder/wrap-lua-xoe-han-quoc-thumb.png",
    slotConfig: KOREAN_FAN_SLOTS,
  },
  {
    id: "luoi-tuyet-voan-bong",
    name: "Lưới Tuyết Voan Bồng",
    price: 25000,
    description: "Giấy pastel phối lưới voan tuyết trắng xếp nhún tròn phồng",
    outerColor: "#D8B9C6",
    innerColor: "#FFFFFF",
    backImage: "/images/builder/wrap-luoi-tuyet-voan-bong-back.png",
    frontImage: "/images/builder/wrap-luoi-tuyet-voan-bong-front.png",
    thumbImage: "/images/builder/wrap-luoi-tuyet-voan-bong-thumb.png",
    slotConfig: SNOW_TULLE_SLOTS,
  },
  {
    id: "bao-vintage",
    name: "Giấy Báo Vintage",
    price: 18000,
    description: "Giấy báo chữ cổ điển gấp chéo lệch tầng, nơ dây thừng gai",
    outerColor: "#DFD0B8",
    innerColor: "#F7F0E4",
    backImage: "/images/builder/wrap-bao-vintage-back.png",
    frontImage: "/images/builder/wrap-bao-vintage-front.png",
    thumbImage: "/images/builder/wrap-bao-vintage-thumb.png",
    slotConfig: VINTAGE_ASYM_SLOTS,
  },
  {
    id: "tui-hoa-de-ban",
    name: "Túi Hoa Để Bàn",
    price: 30000,
    description: "Túi giấy kraft đứng có quai xách & nơ ruy băng (cắm đứng thẳng)",
    outerColor: "#C5986C",
    innerColor: "#F6E7D6",
    backImage: "/images/builder/wrap-tui-hoa-de-ban-back.png",
    frontImage: "/images/builder/wrap-tui-hoa-de-ban-front.png",
    thumbImage: "/images/builder/wrap-tui-hoa-de-ban-thumb.png",
    slotConfig: STANDING_TOTE_SLOTS,
  },
];

export const BOUQUET_ADDONS: BouquetAddon[] = [
  {
    id: "den-led",
    name: "Dây đèn LED đom đóm",
    price: 20000,
    description: "Ánh vàng ấm lung linh quấn nhẹ quanh bó hoa",
  },
  {
    id: "tui-kinh",
    name: "Túi kính trong xách quà",
    price: 15000,
    description: "Cứng cáp, tiện xách tay và giữ dáng giấy gói đẹp",
  },
];

export const FLOWER_STEMS: FlowerStemItem[] = [
  // TRANG 1: 3 HOA CHÍNH KINH ĐIỂN (khớp đúng ảnh mẫu bên phải)
  {
    id: "tulip-kem",
    name: "Tulip Len Kem Sữa",
    shortName: "Tulip Kem",
    category: "main",
    price: 30000,
    unitLabel: "/cành",
    colorTag: "#F3E6D3",
    imageUrl: "/images/builder/tulip-cream.png",
    defaultScale: 1,
    widthPct: 28,
  },
  {
    id: "tulip-hong",
    name: "Tulip Len Hồng Đất",
    shortName: "Tulip Hồng",
    category: "main",
    price: 30000,
    unitLabel: "/cành",
    colorTag: "#DDA3A0",
    imageUrl: "/images/builder/tulip-pink.png",
    defaultScale: 1,
    widthPct: 30,
  },
  {
    id: "huong-duong",
    name: "Hoa Hướng Dương Len",
    shortName: "Hoa hướng dương",
    category: "main",
    price: 45000,
    unitLabel: "/cành",
    colorTag: "#EAB943",
    imageUrl: "/images/builder/sunflower.png",
    defaultScale: 1.06,
    widthPct: 31,
  },

  // TRANG 2: TULIP TÍM • CÚC HỌA MI • HỒNG PHẤN
  {
    id: "tulip-tim",
    name: "Tulip Len Tím Oải Hương",
    shortName: "Tulip Tím",
    category: "main",
    price: 32000,
    unitLabel: "/cành",
    colorTag: "#BEA1D4",
    imageUrl: "/images/builder/tulip-lavender.png",
    defaultScale: 1,
    widthPct: 23,
  },
  {
    id: "cuc-hoa-mi",
    name: "Cúc Họa Mi Len Trắng",
    shortName: "Cúc Họa Mi",
    category: "filler",
    price: 25000,
    unitLabel: "/cành",
    colorTag: "#FFFDF7",
    imageUrl: "/images/builder/daisy.png",
    defaultScale: 0.96,
    widthPct: 26,
  },
  {
    id: "hong-phan",
    name: "Hoa Hồng Xoắn Hồng Phấn",
    shortName: "Hồng Phấn",
    category: "main",
    price: 40000,
    unitLabel: "/cành",
    colorTag: "#DEA6AE",
    imageUrl: "/images/builder/rose-blush.png",
    defaultScale: 1.04,
    widthPct: 27,
  },

  // TRANG 3: HỒNG ĐỎ TRẦM • HOA LƯU LY XANH • HOA LINH LAN TRẮNG
  {
    id: "hong-do-tram",
    name: "Hoa Hồng Xoắn Đỏ Trầm",
    shortName: "Hồng Đỏ Trầm",
    category: "main",
    price: 40000,
    unitLabel: "/cành",
    colorTag: "#9A424D",
    imageUrl: "/images/builder/rose-burgundy.png",
    defaultScale: 1.04,
    widthPct: 25,
  },
  {
    id: "luu-ly",
    name: "Hoa Lưu Ly Xanh Pastel",
    shortName: "Hoa Lưu Ly Xanh",
    category: "filler",
    price: 28000,
    unitLabel: "/cành",
    colorTag: "#9CC8F2",
    imageUrl: "/images/builder/forget-me-not.png",
    defaultScale: 0.96,
    widthPct: 23,
  },
  {
    id: "hoa-linh-lan",
    name: "Hoa Linh Lan Trắng Len",
    shortName: "Hoa Linh Lan Trắng",
    category: "filler",
    price: 35000,
    unitLabel: "/cành",
    colorTag: "#F9F9F7",
    imageUrl: "/images/builder/lily-of-the-valley.png",
    defaultScale: 1.02,
    widthPct: 27,
  },

  // TRANG 4: HOA LAVENDER • CẨM TÚ CẦU PASTEL • NHÀNH HOA BI TRẮNG
  {
    id: "hoa-lavender",
    name: "Hoa Lavender Oải Hương",
    shortName: "Hoa Lavender",
    category: "filler",
    price: 30000,
    unitLabel: "/cành",
    colorTag: "#9B74CE",
    imageUrl: "/images/builder/lavender.png",
    defaultScale: 1.04,
    widthPct: 22,
  },
  {
    id: "cam-tu-cau",
    name: "Cẩm Tú Cầu Len Pastel",
    shortName: "Cẩm Tú Cầu Pastel",
    category: "main",
    price: 50000,
    unitLabel: "/cành",
    colorTag: "#B8C7D4",
    imageUrl: "/images/builder/hydrangea.png",
    defaultScale: 1.06,
    widthPct: 28,
  },
  {
    id: "nhanh-hoa-bi",
    name: "Nhành Hoa Bi Trắng Len",
    shortName: "Nhành Hoa Bi Trắng",
    category: "filler",
    price: 15000,
    unitLabel: "/nhành",
    colorTag: "#FFFDF5",
    imageUrl: "/images/builder/baby-breath.png",
    defaultScale: 1.04,
    widthPct: 29,
  },
];

export const HERO_DEFAULT_BOUQUET_IMAGE =
  "/images/builder/hero-default-bouquet.png";

export const BOUQUET_PRESETS: BouquetPreset[] = [
  {
    id: "preset-tulip",
    name: "Tulip Kem Hồng",
    subtitle: "2 Tulip Kem, 2 Tulip Hồng & Cúc",
    thumbnail: "/images/hero/decorex-sunlit-editorial.jpg",
    paperId: "lua-xoe-han-quoc",
    addonIds: [],
    stems: [
      { stemId: "nhanh-hoa-bi", x: 52, y: 14, rotation: 6, scale: 0.96, zIndex: 12 },
      { stemId: "tulip-kem", x: 44, y: 15, rotation: -10, scale: 1.14, zIndex: 22 },
      { stemId: "tulip-hong", x: 61, y: 17, rotation: 16, scale: 1.08, zIndex: 20, flipX: true },
      { stemId: "tulip-hong", x: 35, y: 27, rotation: -24, scale: 1.12, zIndex: 32 },
      { stemId: "tulip-kem", x: 64, y: 29, rotation: 22, scale: 1.08, zIndex: 34, flipX: true },
      { stemId: "cuc-hoa-mi", x: 49, y: 31, rotation: -2, scale: 0.92, zIndex: 40 },
    ],
  },
  {
    id: "preset-pastel-lavender",
    name: "Tulip Hồng Pastel",
    subtitle: "Lưới tuyết voan bồng & Lavender",
    thumbnail:
      "/images/decorex/enhanced/card/originals_hd_and_album/Len_Handmade_ND/DX-LND-003__bo-tulip-len-phoi-hai-canh-hoa-nam-canh/orig-02__pink_clean.webp",
    paperId: "luoi-tuyet-voan-bong",
    addonIds: [],
    stems: [
      { stemId: "nhanh-hoa-bi", x: 33, y: 15, rotation: -24, scale: 0.94, zIndex: 10, flipX: false },
      { stemId: "hoa-lavender", x: 67, y: 14, rotation: 24, scale: 1.02, zIndex: 11, flipX: true },
      { stemId: "tulip-tim", x: 35, y: 14, rotation: -22, scale: 1.1, zIndex: 21 },
      { stemId: "hong-phan", x: 50, y: 12, rotation: 0, scale: 1.14, zIndex: 26 },
      { stemId: "tulip-hong", x: 65, y: 15, rotation: 22, scale: 1.06, zIndex: 22, flipX: true },
      { stemId: "luu-ly", x: 39, y: 23, rotation: -16, scale: 1.02, zIndex: 33 },
      { stemId: "cuc-hoa-mi", x: 52, y: 25, rotation: 2, scale: 0.94, zIndex: 38 },
    ],
  },
  {
    id: "preset-sunflower",
    name: "Hướng Dương Rực Rỡ",
    subtitle: "Giấy lụa xòe Hàn Quốc rạng rỡ",
    thumbnail: "/images/builder/preset-sunflower-thumb.png",
    paperId: "lua-xoe-han-quoc",
    addonIds: [],
    stems: [
      { stemId: "nhanh-hoa-bi", x: 31, y: 19, rotation: -26, scale: 0.96, zIndex: 10, flipX: false },
      { stemId: "hoa-linh-lan", x: 69, y: 18, rotation: 24, scale: 0.98, zIndex: 11, flipX: true },
      { stemId: "huong-duong", x: 50, y: 15, rotation: 0, scale: 1.18, zIndex: 25 },
      { stemId: "cuc-hoa-mi", x: 34, y: 26, rotation: -24, scale: 0.98, zIndex: 31 },
      { stemId: "cuc-hoa-mi", x: 66, y: 26, rotation: 24, scale: 0.98, zIndex: 32, flipX: true },
      { stemId: "tulip-kem", x: 40, y: 30, rotation: -14, scale: 1.04, zIndex: 36 },
    ],
  },
  {
    id: "preset-rose",
    name: "Hồng Cổ Điển Vintage",
    subtitle: "Giấy báo vintage & Linh Lan",
    thumbnail: "/images/builder/wrap-bao-vintage-thumb.png",
    paperId: "bao-vintage",
    addonIds: [],
    stems: [
      { stemId: "nhanh-hoa-bi", x: 36, y: 16, rotation: -20, scale: 0.94, zIndex: 10, flipX: false },
      { stemId: "hoa-linh-lan", x: 64, y: 16, rotation: 20, scale: 0.96, zIndex: 11, flipX: true },
      { stemId: "cam-tu-cau", x: 50, y: 14, rotation: 0, scale: 1.12, zIndex: 18 },
      { stemId: "hong-do-tram", x: 37, y: 22, rotation: -18, scale: 1.1, zIndex: 26 },
      { stemId: "hong-phan", x: 63, y: 22, rotation: 18, scale: 1.1, zIndex: 27, flipX: true },
      { stemId: "cuc-hoa-mi", x: 50, y: 29, rotation: -2, scale: 0.94, zIndex: 35 },
    ],
  },
];

export function getStemById(id: string): FlowerStemItem | undefined {
  return FLOWER_STEMS.find((s) => s.id === id);
}

export function getPaperById(id: string): WrappingPaper {
  return WRAPPING_PAPERS.find((p) => p.id === id) || WRAPPING_PAPERS[0];
}

/**
 * Physical Bouquet Stem Geometry per Wrapping Silhouette:
 * - Korean Fan & Snow Tulle: generous -35deg to +35deg radial bouquet bloom fan.
 * - Standing Tote Bag: upright -10deg to +10deg stems standing straight from bag mouth.
 */
export function computeNaturalStemRotation(
  x: number,
  y: number,
  isCharm = false,
  slotConfig: WrapSlotConfig = CLASSIC_CONE_SLOTS
): number {
  const dx = x - slotConfig.pivotX;
  const dy = Math.max(14, slotConfig.pivotY - y);
  const rawDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
  const damping = isCharm
    ? Math.min(0.45, slotConfig.rotDamping * 0.5)
    : slotConfig.rotDamping;
  const maxAngle = isCharm
    ? Math.min(16, slotConfig.maxFanDeg)
    : slotConfig.maxFanDeg;
  return Math.max(-maxAngle, Math.min(maxAngle, Math.round(rawDeg * damping)));
}

/**
 * Florist Auto-Arrange tailored to the active Wrapping Paper silhouette:
 * - Korean Fan & Snow Tulle: blooms spread widely (-35°..+35°) for a lush, full silhouette.
 * - Standing Kraft Tote: blooms stand straight up (0° tote, -10°..+10° gentle upright cluster).
 */
export function autoArrangeStems(
  placed: PlacedStem[],
  paperId = "kraft-moc"
): PlacedStem[] {
  if (placed.length === 0) return placed;
  const cfg = getPaperById(paperId).slotConfig;
  const isUprightTote = cfg.silhouette === "standing-tote";
  const isWideFan =
    cfg.silhouette === "korean-fan" || cfg.silhouette === "snow-tulle";

  const foliage: PlacedStem[] = [];
  const mainFlowers: PlacedStem[] = [];
  const fillerFlowers: PlacedStem[] = [];
  const charms: PlacedStem[] = [];

  for (const item of placed) {
    const def = getStemById(item.stemId);
    if (!def) continue;
    if (
      def.id === "nhanh-hoa-bi" ||
      def.id === "hoa-lavender" ||
      def.id === "hoa-linh-lan"
    ) {
      foliage.push(item);
    } else if (def.category === "main") {
      mainFlowers.push(item);
    } else if (def.category === "charm") {
      charms.push(item);
    } else {
      fillerFlowers.push(item);
    }
  }

  const arrangeArc = (
    items: PlacedStem[],
    yCenter: number,
    arcLift: number,
    xSpan: number,
    baseZ: number,
    isCharm = false,
    fanOverride?: number,
    customT?: number[],
    yJitter?: number[],
    scaleJitter?: number[]
  ): PlacedStem[] => {
    const n = items.length;
    if (n === 0) return [];
    return items.map((item, idx) => {
      const def = getStemById(item.stemId);
      const baseScale = def?.defaultScale ?? 1;
      const t =
        customT && customT[idx] !== undefined
          ? customT[idx]
          : n === 1
            ? 0
            : n === 2
              ? idx === 0
                ? -0.38
                : 0.42
              : (idx / (n - 1)) * 2 - 1;
      const x = Math.round(50 + t * (xSpan / 2));
      const jitterY = yJitter ? yJitter[idx % yJitter.length] : idx % 2 === 0 ? -1 : 2;
      const y = Math.round(yCenter + t * t * arcLift + jitterY);
      const scaleMult = scaleJitter
        ? scaleJitter[idx % scaleJitter.length]
        : idx % 2 === 0
          ? 1.18
          : 1.09;
      let rotation: number;
      if (isWideFan && !isCharm) {
        const limit = fanOverride ?? cfg.maxFanDeg;
        rotation = Math.round(t * limit);
      } else if (isUprightTote) {
        rotation = Math.round(t * (isCharm ? 4 : cfg.maxFanDeg));
      } else {
        rotation = computeNaturalStemRotation(x, y, isCharm, cfg);
      }
      const centerBoost = Math.round((1 - Math.abs(t)) * 3);
      return {
        ...item,
        x,
        y,
        rotation,
        scale:
          Math.round(Math.max(0.82, Math.min(1.26, baseScale * scaleMult)) * 100) /
          100,
        flipX: x > 52,
        zIndex: baseZ + idx + centerBoost,
      };
    });
  };

  let arrangedMain: PlacedStem[] = [];
  if (mainFlowers.length <= 3) {
    arrangedMain = arrangeArc(
      mainFlowers,
      cfg.yTop,
      isUprightTote ? 2.5 : 5,
      Math.min(cfg.xSpan, mainFlowers.length * (isWideFan ? 15 : 11)),
      20,
      false,
      cfg.maxFanDeg,
      undefined,
      [-1.5, 2, 0],
      [1.22, 1.12, 1.18]
    );
  } else {
    // Organic staggered heights & varied bloom scales (never flat horizontal rows!)
    const topCount = Math.ceil(mainFlowers.length / 2);
    const topSlice = mainFlowers.slice(0, topCount);
    const frontSlice = mainFlowers.slice(topCount);
    arrangedMain = [
      ...arrangeArc(
        topSlice,
        cfg.yTop,
        isUprightTote ? 2 : 4.5,
        Math.round(cfg.xSpan * (topSlice.length === 2 ? 0.88 : 0.94)),
        20,
        false,
        Math.round(cfg.maxFanDeg * 0.72),
        topSlice.length === 2 ? [-0.32, 0.4] : undefined,
        [-1.5, 2.2, -0.5],
        [1.22, 1.11, 1.17]
      ),
      ...arrangeArc(
        frontSlice,
        cfg.yFront,
        isUprightTote ? 1.5 : 3.5,
        cfg.xSpan,
        30,
        false,
        cfg.maxFanDeg,
        frontSlice.length === 2
          ? isUprightTote
            ? [-0.74, 0.74]
            : [-0.78, 0.76]
          : undefined,
        [0, 2.5, 1],
        [1.18, 1.12, 1.15]
      ),
    ];
  }

  const arrangedFoliage = arrangeArc(
    foliage,
    cfg.yFoliage,
    isUprightTote ? 1.5 : 3.5,
    Math.min(38, Math.max(cfg.xSpan - 2, foliage.length * 14)),
    10,
    false,
    Math.round(cfg.maxFanDeg * 0.78),
    foliage.length === 2 ? [-0.88, 0.88] : undefined,
    [0, 1.5],
    [0.94, 0.92]
  );

  // Fillers tucked closely beside main blooms + nestled low center-front (never detached!)
  const arrangedFillers =
    fillerFlowers.length === 2
      ? [
          ...arrangeArc(
            [fillerFlowers[0]],
            Math.max(14, cfg.yFront - (isUprightTote ? 1 : 4)),
            0,
            cfg.xSpan,
            15,
            false,
            Math.round(cfg.maxFanDeg * 0.8),
            [isUprightTote ? -0.44 : -0.78],
            [-1],
            [0.86]
          ),
          ...arrangeArc(
            [fillerFlowers[1]],
            cfg.yFiller,
            0,
            cfg.xSpan,
            40,
            false,
            cfg.maxFanDeg,
            [isUprightTote ? 0.03 : -0.02],
            [1],
            [0.96]
          ),
        ]
      : arrangeArc(
          fillerFlowers,
          cfg.yFiller,
          isUprightTote ? 1.5 : 3,
          Math.min(cfg.xSpan, Math.max(20, fillerFlowers.length * 12)),
          40,
          false,
          Math.round(cfg.maxFanDeg * 0.76),
          undefined,
          [0, 2, -1],
          [0.94, 0.86, 0.92]
        );

  const arrangedCharms = arrangeArc(
    charms,
    cfg.yCharm,
    1.5,
    Math.min(20, charms.length * 10),
    56,
    true
  );

  return [
    ...arrangedFoliage,
    ...arrangedMain,
    ...arrangedFillers,
    ...arrangedCharms,
  ];
}
