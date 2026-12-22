import type { Product, ProductVariant } from "@/data/catalog";

/**
 * Product image resolution & clean-cover helpers for DecoreX.
 *
 * 1. Strips low-resolution thumbnail suffixes (`_tn`, `_thumb`, `_small`, resize query params)
 *    and upgrades `/enhanced/card/` or `/thumb/` paths to full-resolution `/enhanced/detail/`
 *    so product cards always load crisp, high-resolution imagery.
 * 2. Prefers clean, ad-frame-free photos from a product's gallery over promotional covers.
 */

const PROMO_FILENAME_PATTERN =
  /(promo|voucher|banner|khung|quang-cao|quang_cao|frame|ad_|_ad\.)/i;

export function upgradeProductImageUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return "";
  let url = rawUrl.trim();
  if (!url) return "";

  // Strip restrictive size/thumbnail query parameters on remote or local URLs
  if (url.includes("?")) {
    const [base, qs] = url.split("?", 2);
    const params = new URLSearchParams(qs);
    for (const key of ["w", "width", "h", "height", "size", "resize", "thumb", "quality", "q"]) {
      params.delete(key);
    }
    const cleanQs = params.toString();
    url = cleanQs ? `${base}?${cleanQs}` : base;
  }

  // Remove Shopee / CDN thumbnail suffixes like `_tn`, `_tn.webp`, `_thumb.jpg`, `_small.png`
  url = url.replace(/_tn(?=\.[a-z0-9]+$|$)/i, "");
  url = url.replace(/(_thumb|_small|-thumb)(?=\.[a-z0-9]+$)/i, "");

  // Prefer full-resolution detail variants over downscaled card/thumb directories
  if (url.startsWith("/images/decorex/enhanced/card/")) {
    url = url.replace(
      "/images/decorex/enhanced/card/",
      "/images/decorex/enhanced/detail/"
    );
  } else if (url.startsWith("/images/decorex/thumb/")) {
    url = url.replace("/images/decorex/thumb/", "/images/decorex/detail/");
  } else if (url.startsWith("/images/decorex/card/")) {
    url = url.replace("/images/decorex/card/", "/images/decorex/detail/");
  }

  return url;
}

export function isLikelyPromoImage(url: string): boolean {
  return PROMO_FILENAME_PATTERN.test(url);
}

/**
 * Picks the cleanest, highest-resolution cover image for a product card.
 * Prefers `/images/decorex/clean/` or `/images/decorex/studio/` covers, then
 * clean non-promo gallery entries, then the upgraded primary `product.image`.
 */
export function getCleanProductCover(product: {
  image?: string;
  cardImage?: string;
  gallery?: string[];
}): string {
  const candidates: string[] = [];

  if (product.image) candidates.push(upgradeProductImageUrl(product.image));
  if (product.gallery && product.gallery.length > 0) {
    for (const g of product.gallery) {
      const upgraded = upgradeProductImageUrl(g);
      if (upgraded && !candidates.includes(upgraded)) {
        candidates.push(upgraded);
      }
    }
  }
  if (product.cardImage) {
    const upgraded = upgradeProductImageUrl(product.cardImage);
    if (upgraded && !candidates.includes(upgraded)) {
      candidates.push(upgraded);
    }
  }

  if (candidates.length === 0) return "";

  // 1. Prefer newly shot Shop 3 Studio HD (`/images/decorex/hd/`) first
  const preferredHd = candidates.find((u) => u.includes("/images/decorex/hd/"));
  if (preferredHd) return preferredHd;

  // 2. Then verified studio / cleaned / explicit `_clean` photos
  const preferredClean = candidates.find(
    (u) =>
      u.includes("/images/decorex/studio/") ||
      u.includes("/images/decorex/clean/") ||
      /clean/i.test(u)
  );
  if (preferredClean) return preferredClean;

  // 3. Otherwise pick the first non-promo candidate
  const nonPromo = candidates.find((u) => !isLikelyPromoImage(u));
  return nonPromo || candidates[0];
}

export const FALLBACK_STUDIO_IMAGE = "/images/hero/slide-1-tulip-bouquet.jpg";

export function getProductAlbum(product?: Product | null): string[] {
  if (!product) return [];
  return Array.from(new Set([
    product.image, ...(product.gallery || []), ...product.variants.map(v => v.image),
  ].filter((src): src is string => !!src)));
}

export function isReferencePhoto(product: Product, variant?: ProductVariant) {
  return !variant?.image || !!variant.imageIsReference ||
    product.variants.some(other => other.id !== variant.id && other.image === variant.image);
}

export function orderPhoto(product: Product, variant?: ProductVariant) {
  return {
    image: variant?.image || product.image,
    imageFocus: variant?.imageFocus,
    imageIsReference: isReferencePhoto(product, variant),
  };
}

export function getVariantPhotoCaption(
  variant: { name: string; imageIsReference?: boolean } | undefined,
  variantPhoto: string | null,
  displayedPhoto: string,
  failed: boolean,
  reference = variant?.imageIsReference
): string {
  if (!displayedPhoto || failed) return "Chưa tải được ảnh sản phẩm";
  const label = variant?.name;
  if (!variantPhoto || displayedPhoto !== variantPhoto) {
    return label ? "Ảnh chung · Mẫu đang chọn: " + label : "Ảnh chung của sản phẩm";
  }
  if (displayedPhoto.startsWith("/images/decorex/variant-references/")) {
    return "Ảnh tham khảo kiểu dáng";
  }
  if (displayedPhoto.startsWith("/images/decorex/ai-mockups/")) {
    return label ? label + " · Ảnh minh họa" : "Ảnh minh họa";
  }
  return reference ? (label ? label + " · Ảnh minh họa" : "Ảnh minh họa chung") : label || "Ảnh sản phẩm";
}

/**
 * Returns true when a product has a valid, non-placeholder image path (including
 * Studio HD `/images/decorex/hd/`, local enhanced/clean/detail albums, or remote
 * product URLs). Only products with empty/missing/broken covers are hidden so
 * customers never encounter "Chưa có ảnh gốc" placeholders.
 */
export function hasValidProductImage(product: {
  hasRealImage?: boolean;
  imageQuality?: string;
  image?: string;
  cardImage?: string;
  gallery?: string[];
}): boolean {
  if (!product.hasRealImage || product.imageQuality === "missing") return false;
  const cover = getCleanProductCover(product);
  if (!cover || /placeholder/i.test(cover)) return false;
  return (
    cover.startsWith("/images/") ||
    cover.startsWith("http://") ||
    cover.startsWith("https://")
  );
}

/**
 * Visual-quality ranking tier for storefront sorting:
 *   6: Newly shot Studio HD (`/images/decorex/hd/`) — always FIRST
 *   5: Studio / native >= 1000px HD
 *   4: Native >= 800px high-res
 *   3: Native >= 600px
 *   2: Cleaned ad-free cover (`/images/decorex/clean/`)
 *   1: Older enhanced/thumbnail cover (pushed to bottom)
 *   0: Missing / invalid image (hidden from storefront)
 */
export function getProductImagePriority(product: {
  hasRealImage?: boolean;
  imageQuality?: string;
  image?: string;
  cardImage?: string;
  gallery?: string[];
  nativeImageWidth?: number;
}): number {
  if (!hasValidProductImage(product)) return 0;
  const cover = getCleanProductCover(product);
  if (cover.includes("/images/decorex/hd/")) return 6;
  const nativeW = product.nativeImageWidth ?? 0;
  if (cover.includes("/images/decorex/studio/") || nativeW >= 1000) return 5;
  if (nativeW >= 800) return 4;
  if (nativeW >= 600) return 3;
  if (cover.includes("/images/decorex/clean/")) return 2;
  return 1;
}
