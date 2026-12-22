"use client";

import { useCallback, useState } from "react";
import type { Product } from "@/data/catalog";
import { getProductAlbum, getVariantPhotoCaption, isReferencePhoto } from "./productImages";

export function useVariantGallery(product?: Product | null) {
  const [selection, setSelection] = useState({ id: product?.id, index: 0, slide: null as number | null });
  const [failed, setFailedPhotoSrc] = useState<string | null>(null);
  const current = product?.id === selection.id;
  const selectedVariantIdx = current && product?.variants[selection.index] ? selection.index : 0;
  const activeVariant = product?.variants[selectedVariantIdx];
  const album = getProductAlbum(product);
  const chosen = Math.max(0, album.indexOf(activeVariant?.image || ""));
  const index = current && selection.slide !== null && album[selection.slide] ? selection.slide : chosen;
  const src = album[index] || "";
  const photoFailed = !src || failed === src;
  const reference = !!product && isReferencePhoto(product, activeVariant);
  const focus = src === activeVariant?.image ? activeVariant.imageFocus : undefined;
  const photoCaption = getVariantPhotoCaption(activeVariant, activeVariant?.image || null, src, photoFailed, reference);
  const showNote = photoFailed || reference || src !== activeVariant?.image;
  const note = photoFailed ? "Chưa tải được ảnh. Vui lòng kiểm tra tên mẫu trước khi đặt."
    : src.startsWith("/images/decorex/variant-references/") ? "Ảnh tham khảo kiểu dáng sản phẩm, không phải ảnh riêng của mẫu đang chọn. Màu, số lượng và phụ kiện có thể khác; xem tên phân loại."
    : src.startsWith("/images/decorex/ai-mockups/round3-kits/") ? "Ảnh minh họa thành phẩm. Sản phẩm là bộ nguyên liệu; thành phần theo phân loại đã chọn."
    : src.startsWith("/images/decorex/ai-mockups/round3/") ? "Ảnh minh họa theo mẫu gốc và tên phân loại. Màu, kiểu dáng và chi tiết thực tế có thể khác; xác nhận mẫu trước khi đặt."
    : src.startsWith("/images/decorex/ai-mockups/") ? "Ảnh minh họa từ mẫu gốc. Màu thực tế có thể khác đôi chút."
    : focus ? "Vòng tròn đánh dấu mẫu bạn chọn trong ảnh chung. Quy cách theo tên phân loại."
    : "Ảnh minh họa chung. Màu sắc, số lượng và phụ kiện theo phân loại bạn chọn.";
  const handleSelectVariant = useCallback((index: number) => {
    setSelection({ id: product?.id, index, slide: null });
    setFailedPhotoSrc(null);
  }, [product?.id]);
  function move(step: number) {
    if (!album.length) return;
    setFailedPhotoSrc(null);
    setSelection({ id: product?.id, index: selectedVariantIdx, slide: (index + step + album.length) % album.length });
  }
  return { album, selectedVariantIdx, activeVariant, handleSelectVariant, src, focus, index,
    photoFailed, photoCaption, showNote, note, setFailedPhotoSrc, prevPhoto: () => move(-1), nextPhoto: () => move(1) };
}

