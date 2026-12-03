/**
 * =====================================================================
 * DỮ LIỆU XƯỞNG TỰ MIX BÓ HOA LEN ẢNH THẬT DECOREX (PHIÊN BẢN SẮC NÉT)
 * =====================================================================
 * Toàn bộ ảnh tách nền thật chất lượng cao (.png) nằm trong: public/images/builder/
 * Bạn có thể thay bất kỳ nhành hoa hoặc giấy gói nào bằng ảnh chụp thật
 * của tiệm chỉ bằng cách thay file trong thư mục này và sửa giá bên dưới.
 */

export type StemCategory = "main" | "filler" | "charm";

export interface WrappingPaper {
  id: string;
  name: string;
  price: number;
  description: string;
  outerColor: string;
  innerColor: string;
  backImage: string;
  frontImage: string;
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
  /** Horizontal center inside stage as percentage (22 to 78) */
  x: number;
  /** Vertical anchor of flower bloom as percentage (12 to 48) */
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

export const WRAPPING_PAPERS: WrappingPaper[] = [
  {
    id: "kraft-moc",
    name: "Giấy Kraft Mộc",
    price: 15000,
    description: "Giấy kraft nâu mộc phối lót lụa kem & nơ satin",
    outerColor: "#C19B74",
    innerColor: "#F5EEE2",
    backImage: "/images/builder/wrap-kraft-moc-back.png",
    frontImage: "/images/builder/wrap-kraft-moc-front.png",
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
  },
  {
    id: "bao-vintage",
    name: "Giấy Báo Vintage",
    price: 20000,
    description: "In họa tiết chữ cổ điển mộc mạc, chụp hình cực nghệ",
    outerColor: "#DFD0B8",
    innerColor: "#F7F0E4",
    backImage: "/images/builder/wrap-bao-vintage-back.png",
    frontImage: "/images/builder/wrap-bao-vintage-front.png",
  },
  {
    id: "xanh-xo-thom",
    name: "Giấy Xanh Xô Thơm",
    price: 20000,
    description: "Xanh sage trầm mát, nổi bật hoa hướng dương & cúc trắng",
    outerColor: "#A5B59C",
    innerColor: "#F1F5EE",
    backImage: "/images/builder/wrap-xanh-xo-thom-back.png",
    frontImage: "/images/builder/wrap-xanh-xo-thom-front.png",
  },
  {
    id: "phoi-hai-lop",
    name: "Giấy Nâu Cacao 2 Lớp",
    price: 30000,
    description: "Tông nâu espresso trầm sang trọng tương phản lót lụa kem",
    outerColor: "#8B6952",
    innerColor: "#F8F1E6",
    backImage: "/images/builder/wrap-phoi-hai-lop-back.png",
    frontImage: "/images/builder/wrap-phoi-hai-lop-front.png",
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
  // HOA CHÍNH (Ảnh chụp macro hoa len thật 100%, rõ từng mũi len)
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
    widthPct: 21,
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
    widthPct: 21,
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
    defaultScale: 1.08,
    widthPct: 27,
  },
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
    widthPct: 21,
  },
  {
    id: "tulip-do",
    name: "Tulip Len Đỏ Nhung",
    shortName: "Tulip Đỏ",
    category: "main",
    price: 32000,
    unitLabel: "/cành",
    colorTag: "#BD4A52",
    imageUrl: "/images/builder/tulip-red.png",
    defaultScale: 1,
    widthPct: 21,
  },
  {
    id: "tulip-vang",
    name: "Tulip Len Vàng Bơ",
    shortName: "Tulip Vàng",
    category: "main",
    price: 30000,
    unitLabel: "/cành",
    colorTag: "#EED07C",
    imageUrl: "/images/builder/tulip-yellow.png",
    defaultScale: 1,
    widthPct: 21,
  },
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
    widthPct: 24,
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
    widthPct: 24,
  },
  {
    id: "hong-kem",
    name: "Hoa Hồng Xoắn Kem Be",
    shortName: "Hồng Kem",
    category: "main",
    price: 40000,
    unitLabel: "/cành",
    colorTag: "#DFD1BE",
    imageUrl: "/images/builder/rose-cream.png",
    defaultScale: 1.04,
    widthPct: 24,
  },
  {
    id: "cam-tu-cau",
    name: "Cẩm Tú Cầu Len Phối Pastel",
    shortName: "Cẩm Tú Cầu",
    category: "main",
    price: 50000,
    unitLabel: "/cành",
    colorTag: "#B8C7D4",
    imageUrl: "/images/builder/hydrangea.png",
    defaultScale: 1.06,
    widthPct: 27,
  },

  // HOA PHỤ & LÁ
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
    widthPct: 22,
  },
  {
    id: "luu-ly",
    name: "Cúc Xanh Lưu Ly Pastel",
    shortName: "Hoa Lưu Ly",
    category: "filler",
    price: 28000,
    unitLabel: "/cành",
    colorTag: "#BBD2E6",
    imageUrl: "/images/builder/forget-me-not.png",
    defaultScale: 0.94,
    widthPct: 21,
  },
  {
    id: "la-khuynh-diep",
    name: "Lá Khuynh Diệp Len",
    shortName: "Lá Khuynh Diệp",
    category: "filler",
    price: 15000,
    unitLabel: "/cành",
    colorTag: "#8EA18A",
    imageUrl: "/images/builder/eucalyptus.png",
    defaultScale: 1.05,
    widthPct: 19,
  },

  // CHARM THÚ MINI GẮN BÓ (Ảnh chụp thú len Amigurumi thật)
  {
    id: "charm-tho",
    name: "Bé Thỏ Len Ôm Tulip Gắn Bó",
    shortName: "Thỏ Len Mini",
    category: "charm",
    price: 45000,
    unitLabel: "/bé",
    colorTag: "#F1E3CE",
    imageUrl: "/images/builder/bunny.png",
    defaultScale: 0.98,
    widthPct: 23,
  },
  {
    id: "charm-gau",
    name: "Bé Gấu Nâu Ôm Tim Gắn Bó",
    shortName: "Gấu Nâu Mini",
    category: "charm",
    price: 45000,
    unitLabel: "/bé",
    colorTag: "#8E5E42",
    imageUrl: "/images/builder/bear.png",
    defaultScale: 0.98,
    widthPct: 24,
  },
];

export const BOUQUET_PRESETS: BouquetPreset[] = [
  {
    id: "preset-tulip",
    name: "Tulip Kem Hồng",
    subtitle: "4 cành tulip + 2 cúc họa mi",
    thumbnail: "/images/hero/decorex-sunlit-editorial.jpg",
    paperId: "kraft-moc",
    addonIds: [],
    stems: [
      { stemId: "cuc-hoa-mi", x: 33, y: 24, rotation: -22, scale: 0.92, zIndex: 14 },
      { stemId: "tulip-kem", x: 44, y: 19, rotation: -7, scale: 1.12, zIndex: 22 },
      { stemId: "tulip-hong", x: 58, y: 20, rotation: 11, scale: 1.12, zIndex: 24, flipX: true },
      { stemId: "tulip-hong", x: 38, y: 31, rotation: -15, scale: 1.06, zIndex: 31 },
      { stemId: "tulip-kem", x: 59, y: 31, rotation: 14, scale: 1.06, zIndex: 33, flipX: true },
      { stemId: "cuc-hoa-mi", x: 48, y: 35, rotation: -2, scale: 0.98, zIndex: 38 },
    ],
  },
  {
    id: "preset-pastel-lavender",
    name: "Tulip Hồng Pastel",
    subtitle: "Dịu dàng & ngọt ngào",
    thumbnail:
      "/images/decorex/enhanced/card/originals_hd_and_album/Len_Handmade_ND/DX-LND-003__bo-tulip-len-phoi-hai-canh-hoa-nam-canh/orig-02__pink_clean.webp",
    paperId: "hong-phan-dat",
    addonIds: ["den-led"],
    stems: [
      { stemId: "la-khuynh-diep", x: 33, y: 21, rotation: -25, scale: 1.06, zIndex: 10, flipX: false },
      { stemId: "la-khuynh-diep", x: 67, y: 21, rotation: 25, scale: 1.06, zIndex: 11, flipX: true },
      { stemId: "tulip-tim", x: 39, y: 22, rotation: -16, scale: 1.02, zIndex: 21 },
      { stemId: "hong-phan", x: 50, y: 21, rotation: 0, scale: 1.08, zIndex: 26 },
      { stemId: "tulip-hong", x: 61, y: 22, rotation: 16, scale: 1.02, zIndex: 22, flipX: true },
      { stemId: "hong-kem", x: 42, y: 32, rotation: -11, scale: 0.98, zIndex: 33 },
      { stemId: "luu-ly", x: 59, y: 33, rotation: 14, scale: 0.96, zIndex: 35, flipX: true },
      { stemId: "cuc-hoa-mi", x: 50, y: 36, rotation: 2, scale: 0.92, zIndex: 38 },
    ],
  },
  {
    id: "preset-sunflower",
    name: "Hướng Dương Rực Rỡ",
    subtitle: "Tốt nghiệp & chúc mừng",
    thumbnail:
      "/images/decorex/enhanced/card/thumbnails_excel_raw/Len_Handmade_ND/SP-1469289223-27992158396__bo-huong-duong-len-phoi-hoa-nhi.webp",
    paperId: "kraft-moc",
    addonIds: ["den-led"],
    stems: [
      { stemId: "la-khuynh-diep", x: 33, y: 21, rotation: -25, scale: 1.06, zIndex: 10, flipX: false },
      { stemId: "la-khuynh-diep", x: 67, y: 21, rotation: 25, scale: 1.06, zIndex: 11, flipX: true },
      { stemId: "huong-duong", x: 50, y: 21, rotation: 0, scale: 1.12, zIndex: 25 },
      { stemId: "cuc-hoa-mi", x: 38, y: 30, rotation: -17, scale: 0.96, zIndex: 31 },
      { stemId: "cuc-hoa-mi", x: 62, y: 30, rotation: 17, scale: 0.96, zIndex: 32, flipX: true },
      { stemId: "tulip-vang", x: 41, y: 35, rotation: -11, scale: 0.94, zIndex: 36 },
      { stemId: "charm-gau", x: 52, y: 32, rotation: 4, scale: 1.02, zIndex: 58 },
    ],
  },
  {
    id: "preset-rose",
    name: "Hồng Cổ Điển & Thỏ",
    subtitle: "Lãng mạn dịp kỷ niệm",
    thumbnail:
      "/images/decorex/enhanced/card/thumbnails_excel_raw/Vuon_Hoa_Len/SP-741248846-47461557868__bo-hoa-len-dan-tay.webp",
    paperId: "phoi-hai-lop",
    addonIds: [],
    stems: [
      { stemId: "la-khuynh-diep", x: 34, y: 20, rotation: -24, scale: 1.06, zIndex: 10, flipX: false },
      { stemId: "la-khuynh-diep", x: 66, y: 20, rotation: 24, scale: 1.06, zIndex: 11, flipX: true },
      { stemId: "cam-tu-cau", x: 50, y: 20, rotation: 0, scale: 1.04, zIndex: 18 },
      { stemId: "hong-do-tram", x: 40, y: 27, rotation: -14, scale: 1.02, zIndex: 26 },
      { stemId: "tulip-do", x: 60, y: 27, rotation: 14, scale: 1.02, zIndex: 27, flipX: true },
      { stemId: "luu-ly", x: 38, y: 35, rotation: -16, scale: 0.92, zIndex: 34 },
      { stemId: "cuc-hoa-mi", x: 62, y: 35, rotation: 16, scale: 0.92, zIndex: 35, flipX: true },
      { stemId: "charm-tho", x: 50, y: 32, rotation: -2, scale: 1.04, zIndex: 58 },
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
 * Physical Bouquet Stem Geometry:
 * Calculates the real angle a flower stem naturally leans when tucked through
 * the hand-tied satin ribbon knot at (50%, 67%) inside the wrapping cone.
 */
export function computeNaturalStemRotation(
  x: number,
  y: number,
  isCharm = false
): number {
  const pivotX = 50;
  const pivotY = 67;
  const dx = x - pivotX;
  const dy = Math.max(14, pivotY - y);
  const rawDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
  const damping = isCharm ? 0.42 : 0.88;
  const maxAngle = isCharm ? 16 : 36;
  return Math.max(-maxAngle, Math.min(maxAngle, Math.round(rawDeg * damping)));
}

/**
 * Florist Auto-Arrange: packs real stems naturally into the Korean kraft cone throat
 * (eucalyptus foliage behind, lush dome of main blooms center, daisies & plush charms upfront).
 */
export function autoArrangeStems(placed: PlacedStem[]): PlacedStem[] {
  if (placed.length === 0) return placed;

  const foliage: PlacedStem[] = [];
  const mainFlowers: PlacedStem[] = [];
  const fillerFlowers: PlacedStem[] = [];
  const charms: PlacedStem[] = [];

  for (const item of placed) {
    const def = getStemById(item.stemId);
    if (!def) continue;
    if (def.id === "la-khuynh-diep") {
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
    isCharm = false
  ): PlacedStem[] => {
    const n = items.length;
    if (n === 0) return [];
    return items.map((item, idx) => {
      const t = n === 1 ? 0 : (idx / (n - 1)) * 2 - 1;
      const x = Math.round(50 + t * (xSpan / 2));
      const y = Math.round(yCenter + t * t * arcLift);
      const rotation = computeNaturalStemRotation(x, y, isCharm);
      // Natural depth layering: center blooms sit slightly prouder than outer rim
      const centerBoost = Math.round((1 - Math.abs(t)) * 3);
      return {
        ...item,
        x,
        y,
        rotation,
        flipX: x > 52,
        zIndex: baseZ + idx + centerBoost,
      };
    });
  };

  let arrangedMain: PlacedStem[] = [];
  if (mainFlowers.length <= 4) {
    arrangedMain = arrangeArc(
      mainFlowers,
      21,
      4.5,
      Math.min(26, mainFlowers.length * 8.5),
      20
    );
  } else {
    const topCount = Math.ceil(mainFlowers.length / 2);
    arrangedMain = [
      ...arrangeArc(mainFlowers.slice(0, topCount), 19, 4.5, 27, 20),
      ...arrangeArc(mainFlowers.slice(topCount), 29, 3, 24, 30),
    ];
  }

  const arrangedFoliage = arrangeArc(
    foliage,
    20,
    4,
    Math.min(34, Math.max(26, foliage.length * 15)),
    10
  );

  const arrangedFillers = arrangeArc(
    fillerFlowers,
    34,
    2,
    Math.min(24, Math.max(16, fillerFlowers.length * 10)),
    40
  );

  // Plush charms (Bunny / Bear) always sit prominently front-and-center above the V-neck cone lip
  const arrangedCharms = arrangeArc(
    charms,
    32,
    1,
    Math.min(16, charms.length * 8),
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
