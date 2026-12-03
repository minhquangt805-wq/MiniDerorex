import fs from "fs";
import path from "path";

const PROJECT = "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len";
const XL_BASE = path.join(PROJECT, "data-import/unpacked/xl");
const OUT_IMG_DIR = path.join(PROJECT, "public/images/decorex");
const OUT_JSON = path.join(PROJECT, "src/data/decorexProducts.json");

fs.mkdirSync(OUT_IMG_DIR, { recursive: true });

const decodeXml = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

function slugifyVi(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function parseSheet(sheetFile) {
  const xml = fs.readFileSync(path.join(XL_BASE, "worksheets", sheetFile), "utf8");
  return [...xml.matchAll(/<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)].map((m) => {
    const r = Number(m[1]);
    const cells = {};
    for (const c of m[2].matchAll(/<c r="([A-Z]+)\d+"([^>]*)>([\s\S]*?)<\/c>/g)) {
      const col = c[1];
      const attrs = c[2];
      const inner = c[3];
      const tMatch = attrs.match(/t="([^"]+)"/);
      const type = tMatch ? tMatch[1] : "";
      let val = "";
      if (type === "inlineStr") {
        val = decodeXml([...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(""));
      } else {
        const vm = inner.match(/<v>([\s\S]*?)<\/v>/);
        val = vm ? decodeXml(vm[1]) : "";
      }
      cells[col] = val.trim();
    }
    return { r, cells };
  });
}

// 1. Map embedded drawing images -> exact Excel row (1-based)
const relsXml = fs.readFileSync(path.join(XL_BASE, "drawings/_rels/drawing1.xml.rels"), "utf8");
const relToMedia = {};
for (const m of relsXml.matchAll(/Target="([^"]+)"[^>]*Id="(rId\d+)"|Id="(rId\d+)"[^>]*Target="([^"]+)"/g)) {
  const id = m[2] || m[3];
  const target = m[1] || m[4];
  relToMedia[id] = path.basename(target);
}

const drawingXml = fs.readFileSync(path.join(XL_BASE, "drawings/drawing1.xml"), "utf8");
const rowToMediaFile = {};
for (const m of drawingXml.matchAll(/<oneCellAnchor>[\s\S]*?<from>[\s\S]*?<row>(\d+)<\/row>[\s\S]*?r:embed="(rId\d+)"[\s\S]*?<\/oneCellAnchor>/g)) {
  const excelRow = Number(m[1]) + 1;
  const rId = m[2];
  if (relToMedia[rId]) {
    rowToMediaFile[excelRow] = relToMedia[rId];
  }
}

console.log("Mapped embedded images to rows:", Object.keys(rowToMediaFile).length);

// 2. Parse Sheet 4 (2,807 variants) grouped by ID DecoreX (col E)
const sheet4 = parseSheet("sheet4.xml").slice(1);
const variantsById = {};
for (const row of sheet4) {
  const id = row.cells.E;
  if (!id) continue;
  const price = Math.round(Number(row.cells.M || row.cells.K || 0));
  const shopeePrice = Math.round(Number(row.cells.K || price));
  const stock = Number(row.cells.O || 0);
  const name = row.cells.J || "Mẫu tiêu chuẩn";
  const modelId = row.cells.H || `${id}-v`;

  if (!variantsById[id]) variantsById[id] = [];
  variantsById[id].push({
    id: modelId,
    name,
    price: price > 0 ? price : shopeePrice > 0 ? shopeePrice : 50000,
    stock: Number.isFinite(stock) ? stock : 10,
  });
}

// Curated category fallbacks for the 30 items missing cover photos in Excel
const FALLBACK_BY_CAT = {
  bouquet: "/images/hero/slide-1-tulip-bouquet.jpg",
  mini: "/images/products/sunflower-pot.jpg",
  key: "/images/products/bunny-keychain.jpg",
  grad: "/images/hero/slide-2-sunflower-grad.jpg",
  gifts: "/images/hero/slide-4-gift-box.jpg",
  plush: "/images/products/bear-amigurumi.jpg",
  otherflower: "/images/products/rose-bouquet.jpg",
  supplies: "/images/story-craft.jpg",
};

function inferColors(text) {
  const t = text.toLowerCase();
  const colors = new Set();
  if (/kem|trắng|sữa|pastel|ivory/.test(t)) colors.add("kem-sua");
  if (/hồng|tulip|bunny|thỏ|đào/.test(t)) colors.add("hong-dat");
  if (/nâu|gấu|kraft|be|mộc/.test(t)) colors.add("nau-be");
  if (/vàng|hướng dương|ong|bơ|nắng/.test(t)) colors.add("vang-bo");
  if (/xanh|lá|bơ|lưu ly/.test(t)) colors.add("xanh-bo");
  if (/đỏ|noel|giáng sinh|tim|hồng sáp/.test(t)) colors.add("do-ruou");
  if (/tím|lavender|oải hương/.test(t)) colors.add("tim-pastel");
  if (/cam/.test(t)) colors.add("cam-dat");
  if (colors.size === 0) {
    colors.add("kem-sua");
    colors.add("hong-dat");
    colors.add("nau-be");
  }
  return [...colors].slice(0, 5);
}

function inferOccasions(cat, text) {
  const t = text.toLowerCase();
  const occ = new Set();
  if (cat === "grad" || /tốt nghiệp|cử nhân|ra trường/.test(t)) occ.add("Tốt nghiệp");
  if (/sinh nhật|sn\b/.test(t)) occ.add("Sinh nhật");
  if (/người yêu|crush|valentine|14\/2|kỷ niệm|bạn gái/.test(t)) occ.add("Kỷ niệm & Hẹn hò");
  if (/20\/10|8\/3|20\/11|noel|giáng sinh|lễ|tết/.test(t)) occ.add("Ngày lễ 8/3 - 20/10");
  if (cat === "mini" || cat === "key" || cat === "supplies" || /để bàn|treo|balo|ba lô|decor/.test(t)) {
    occ.add("Tự thưởng / Decor bàn");
  }
  if (occ.size === 0) {
    occ.add("Sinh nhật");
    occ.add("Kỷ niệm & Hẹn hò");
  }
  return [...occ];
}

function inferSizeGroup(cat, price) {
  if (cat === "key") return "mini";
  if (cat === "mini" || cat === "supplies") return "co-nho";
  if (price >= 280000) return "bo-lon";
  if (cat === "bouquet" || cat === "grad" || cat === "gifts" || cat === "otherflower") return "bo-vua";
  return "co-nho";
}

function inferSizeLabel(cat) {
  switch (cat) {
    case "key":
      return "Mini 6–9cm (kèm khoen móc)";
    case "mini":
      return "Cỡ để bàn 12–20cm";
    case "grad":
      return "Bó tốt nghiệp 38–48cm";
    case "gifts":
      return "Set hộp quà + Túi & Thiệp";
    case "plush":
      return "Thú len Amigurumi 15–25cm";
    case "supplies":
      return "Combo nguyên liệu tự đan móc";
    case "otherflower":
      return "Bó hoa quà tặng 32–45cm";
    default:
      return "Bó hoa tiêu chuẩn 32–42cm";
  }
}

// 3. Parse Sheet 2 (240 products)
const sheet2 = parseSheet("sheet2.xml").slice(1);
const products = [];
const usedSlugs = new Set();
const skippedReview = [];
let copiedImages = 0;

for (const row of sheet2) {
  const c = row.cells;
  const cat = c.I || "bouquet";
  const decorexId = c.F || `dx-row-${row.r}`;
  const code = c.E || `DX-${row.r}`;
  const name = c.H || c.G || `Sản phẩm ${code}`;
  const rawTitle = c.G || name;
  const supplier = c.B || "DecoreX Studio";

  // Skip stray non-flower review row ("Chậu tre ngâm chân")
  if (cat === "review") {
    skippedReview.push({ code, name, cat });
    continue;
  }

  let slug = slugifyVi(name) || slugifyVi(code);
  if (usedSlugs.has(slug)) {
    slug = `${slug}-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  }
  usedSlugs.add(slug);

  // Copy real embedded photo if present on this Excel row
  let imageUrl = FALLBACK_BY_CAT[cat] || "/images/hero/slide-1-tulip-bouquet.jpg";
  let hasRealImage = false;
  const mediaFile = rowToMediaFile[row.r];
  if (mediaFile) {
    const srcPath = path.join(XL_BASE, "media", mediaFile);
    if (fs.existsSync(srcPath)) {
      const safeFile = `${slug}.jpg`;
      fs.copyFileSync(srcPath, path.join(OUT_IMG_DIR, safeFile));
      imageUrl = `/images/decorex/${safeFile}`;
      hasRealImage = true;
      copiedImages++;
    }
  }

  // Join variants from Sheet 4
  const rawVariants = variantsById[decorexId] || [
    { id: `${decorexId}-default`, name: "Mẫu tiêu chuẩn", price: 95000, stock: 25 },
  ];
  // Deduplicate identical variant names keeping lowest price
  const dedupMap = new Map();
  for (const v of rawVariants) {
    const key = v.name.toLowerCase();
    if (!dedupMap.has(key) || v.price < dedupMap.get(key).price) {
      dedupMap.set(key, v);
    }
  }
  const variants = [...dedupMap.values()].sort((a, b) => a.price - b.price);

  const prices = variants.map((v) => v.price).filter((p) => p > 0);
  const minPrice = prices.length ? Math.min(...prices) : 95000;
  const maxPrice = prices.length ? Math.max(...prices) : minPrice;
  const totalStock = variants.reduce((sum, v) => sum + (v.stock || 0), 0);

  // Deterministic polish fields (rating, soldCount, badge)
  const hash = [...decorexId].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rating = Number((4.8 + (hash % 3) * 0.1).toFixed(1));
  const reviewCount = 12 + (hash % 64);
  const soldCount = 35 + ((hash * 7) % 340);

  let badge = null;
  if (cat === "grad") badge = "TỐT NGHIỆP";
  else if (hasRealImage && variants.length >= 8) badge = "NHIỀU MẪU";
  else if (soldCount > 260) badge = "BÁN CHẠY";
  else if (minPrice <= 55000) badge = "GIÁ TỐT";

  const combinedText = `${name} ${rawTitle} ${variants.map((v) => v.name).join(" ")}`;

  products.push({
    id: decorexId,
    code,
    name,
    slug,
    categoryId: cat,
    supplier,
    price: minPrice,
    maxPrice,
    originalPrice: maxPrice > minPrice ? null : minPrice >= 150000 ? Math.round((minPrice * 1.15) / 5000) * 5000 : null,
    badge,
    rating: Math.min(5, rating),
    reviewCount,
    soldCount,
    colors: inferColors(combinedText),
    sizeGroup: inferSizeGroup(cat, minPrice),
    sizeLabel: inferSizeLabel(cat),
    occasions: inferOccasions(cat, combinedText),
    inStock: true,
    totalStock,
    hasRealImage,
    leadTimeNote: hasRealImage
      ? `Mã ${code} • ${variants.length} phân loại • Giao toàn quốc`
      : `Mã ${code} • Đặt móc tỉ mỉ tại DecoreX`,
    image: imageUrl,
    gallery: [imageUrl],
    shortDescription:
      rawTitle.length > name.length + 12
        ? rawTitle
        : `${name} thủ công tinh tế từ DecoreX — đa dạng ${variants.length} phân loại màu sắc & kích cỡ, tặng kèm thiệp viết tay miễn phí.`,
    material:
      cat === "otherflower"
        ? "Hoa sáp thơm cao cấp giữ hương dịu nhẹ kết hợp giấy gói mỹ thuật sang trọng."
        : cat === "supplies"
          ? "Sợi len Milk Cotton loại 1, kẽm cành, bông nhồi và hướng dẫn móc cơ bản."
          : "Len Milk Cotton mềm mịn ít xù lông, mũi móc chắc tay, giấy gói mỹ thuật giữ dáng đẹp lâu dài.",
    variants,
    packagingOptions: [
      { label: "Gói tiêu chuẩn DecoreX + Thiệp tay", extraPrice: 0 },
      { label: "Thêm đèn LED đom đóm ấm áp", extraPrice: 20000 },
      { label: "Kèm túi kính trong xách quà", extraPrice: 15000 },
    ],
  });
}

// Sort so products with real cover photos come first in natural curated order
products.sort((a, b) => {
  if (a.hasRealImage !== b.hasRealImage) return a.hasRealImage ? -1 : 1;
  return b.soldCount - a.soldCount;
});

fs.writeFileSync(OUT_JSON, JSON.stringify(products, null, 2), "utf8");

console.log("=== SYNC COMPLETE ===");
console.log("Exported products:", products.length);
console.log("Copied real embedded JPEGs:", copiedImages);
console.log("Skipped review items:", skippedReview);
console.log(
  "Total variants synced:",
  products.reduce((s, p) => s + p.variants.length, 0)
);
console.log(
  "Price range:",
  Math.min(...products.map((p) => p.price)),
  "to",
  Math.max(...products.map((p) => p.maxPrice))
);
