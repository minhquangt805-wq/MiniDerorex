"""
DecoreX Honest HD & WebP Catalog Builder
- Organizes untouched downloaded HD originals in data-import/decorex-hd-archive/<slug>/
- Purges ALL previous AI-upscaled Real-ESRGAN JPEGs from public/images/decorex/
- Builds high-quality WebP for catalog cards (<=640px) & product detail/albums (native HD, NEVER upscaled!)
- Restores remaining native Excel thumbnails at native resolution WebP (honestly tagged imageQuality='thumbnail', NEVER upscaled!)
- Preserves 100% of prices, variants (2,802), codes, categories, suppliers, and business data untouched.
"""
import hashlib
import json
import os
import shutil
import numpy as np
from PIL import Image

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len"
HD_JSON = os.path.join(BASE, "data-import", "DecoreX_240_nguon_anh_HD.json")
MANIFEST_PATH = os.path.join(BASE, "data-import", "decorex-hd-manifest.json")
DB_JSON = os.path.join(BASE, "src", "data", "decorexProducts.json")
ARCHIVE_DIR = os.path.join(BASE, "data-import", "decorex-hd-archive")
RAW_EXCEL_DIR = os.path.join(BASE, "data-import", "raw_decorex_originals")

PUB_DECOREX = os.path.join(BASE, "public", "images", "decorex")
CARD_DIR = os.path.join(PUB_DECOREX, "card")
DETAIL_DIR = os.path.join(PUB_DECOREX, "detail")
THUMB_DIR = os.path.join(PUB_DECOREX, "thumb")


def trim_white_letterbox(pil_img: Image.Image) -> Image.Image:
    """Trim pure-white vertical/horizontal letterbox pillar bars (NEVER upscales)."""
    arr = np.asarray(pil_img.convert("RGB"))
    h, w, _ = arr.shape
    # Detect pure-white columns on left/right (e.g. 4:5 portrait padded to 1:1 with white)
    col_white = np.mean((arr[:, :, 0] > 248) & (arr[:, :, 1] > 248) & (arr[:, :, 2] > 248), axis=0)
    non_white_cols = np.where(col_white < 0.94)[0]
    row_white = np.mean((arr[:, :, 0] > 248) & (arr[:, :, 1] > 248) & (arr[:, :, 2] > 248), axis=1)
    non_white_rows = np.where(row_white < 0.94)[0]

    if len(non_white_cols) < w * 0.45 or len(non_white_rows) < h * 0.45:
        return pil_img

    x0, x1 = int(non_white_cols[0]), int(non_white_cols[-1]) + 1
    y0, y1 = int(non_white_rows[0]), int(non_white_rows[-1]) + 1

    # Only trim if letterbox is substantial (>6% on either side)
    trimmed_w = x1 - x0
    trimmed_h = y1 - y0
    if (w - trimmed_w) > w * 0.08 or (h - trimmed_h) > h * 0.08:
        return pil_img.crop((x0, y0, x1, y1))
    return pil_img


def crop_clean_card_from_1024_sidebar(pil_img: Image.Image) -> Image.Image:
    """
    For a 1024x1024 photo whose right 36% is a Shopee voucher sidebar and left box is ~608x918 real camera pixels,
    crop strictly inside the clean real photo frame without ANY upscaling.
    """
    w, h = pil_img.size
    x0 = int(w * 0.042)
    x1 = int(w * 0.625)
    y0 = int(h * 0.036)
    y1 = int(h * 0.922)
    box = pil_img.crop((x0, y0, x1, y1))
    # Center-crop cleanly to square around upper-middle floral crown (no upscaling!)
    bw, bh = box.size
    if bh > bw:
        top = int((bh - bw) * 0.25)
        return box.crop((0, top, bw, top + bw))
    return box


def make_square_card_no_upscale(pil_img: Image.Image, max_side: int = 640) -> Image.Image:
    """Center-crop to square and downscale ONLY if larger than max_side (NEVER upscales!)."""
    w, h = pil_img.size
    side = min(w, h)
    if w != h:
        left = (w - side) // 2
        top = int((h - side) * 0.35)  # Slight upper focus for flower crowns
        pil_img = pil_img.crop((left, top, left + side, top + side))
    if side > max_side:
        return pil_img.resize((max_side, max_side), Image.Resampling.LANCZOS)
    return pil_img


def main():
    with open(MANIFEST_PATH, encoding="utf-8") as f:
        old_manifest = json.load(f)
    with open(DB_JSON, encoding="utf-8") as f:
        db = json.load(f)

    # Map item_id -> db product (check both id suffix and code substring!)
    by_item = {}
    for p in db:
        id_tail = p["id"].split("-")[-1]
        by_item[id_tail] = p
        code_tail = p["code"].split("-")[-1]
        if code_tail.isdigit() and len(code_tail) >= 8:
            by_item[code_tail] = p

    # 1. Purge ALL old AI-upscaled files from public/images/decorex/
    if os.path.exists(PUB_DECOREX):
        shutil.rmtree(PUB_DECOREX)
    os.makedirs(CARD_DIR, exist_ok=True)
    os.makedirs(DETAIL_DIR, exist_ok=True)
    os.makedirs(THUMB_DIR, exist_ok=True)

    # 2. Process all 12 products with genuine high-res CDN originals
    upgraded_by_db_id = {}
    clean_manifest_products = []

    for entry in old_manifest["products"]:
        item_id = str(entry["item_id"])
        db_prod = by_item.get(item_id)
        if not db_prod:
            print(f"WARNING: item {item_id} not matched in decorexProducts.json")
            continue

        slug = db_prod["slug"]
        old_dir = os.path.join(ARCHIVE_DIR, entry["slug"])
        new_dir = os.path.join(ARCHIVE_DIR, slug)
        if old_dir != new_dir and os.path.exists(old_dir):
            if os.path.exists(new_dir):
                shutil.rmtree(new_dir)
            shutil.move(old_dir, new_dir)

        # Update local_original paths & select clean candidates
        imgs = []
        for im in entry["images"]:
            if "error" in im:
                continue
            fname = os.path.basename(im["local_original"])
            real_path = os.path.join(new_dir, fname)
            if not os.path.exists(real_path):
                continue
            im["local_original"] = os.path.relpath(real_path, BASE).replace("\\", "/")
            imgs.append(im)

        # Prefer CLEAN images (no voucher/promotion sidebar); sort clean >=1000px first
        clean_imgs = [im for im in imgs if im.get("is_clean")]
        used_cropped_fallback = False

        # Sort clean images: >=1000px first, and for DX-LND-001/003 keep natural album order (pink_clean / group first!)
        clean_imgs.sort(key=lambda im: (0 if im.get("is_1000") else 1, im["index"]))

        detail_paths = []
        primary_card_path = None
        primary_w = 0
        primary_h = 0

        if clean_imgs:
            for out_idx, im in enumerate(clean_imgs, 1):
                src = os.path.join(BASE, im["local_original"].replace("/", os.sep))
                with Image.open(src) as pil_raw:
                    pil_rgb = pil_raw.convert("RGB")
                    pil_trimmed = trim_white_letterbox(pil_rgb)
                    tw, th = pil_trimmed.size

                    # Detail WebP: full native resolution (cap at 1200 only if larger, NEVER upscale!)
                    detail_img = pil_trimmed
                    if max(tw, th) > 1200:
                        detail_img.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
                    dw, dh = detail_img.size

                    detail_fname = f"{slug}-{out_idx:02d}.webp"
                    detail_abs = os.path.join(DETAIL_DIR, detail_fname)
                    detail_img.save(detail_abs, format="WEBP", quality=92, method=6)
                    detail_url = f"/images/decorex/detail/{detail_fname}"
                    detail_paths.append(detail_url)

                    if out_idx == 1:
                        primary_w, primary_h = dw, dh
                        card_img = make_square_card_no_upscale(pil_trimmed, max_side=640)
                        card_abs = os.path.join(CARD_DIR, f"{slug}.webp")
                        card_img.save(card_abs, format="WEBP", quality=90, method=6)
                        primary_card_path = f"/images/decorex/card/{slug}.webp"
        else:
            # Special case (e.g. bo-tulip-len-ba-bong): only candidate is 1024x1024 with right voucher sidebar
            # Cleanly crop strictly the left real photo area (~600x600 native pixels, NO upscaling!)
            best = max(imgs, key=lambda x: min(x["width"], x["height"]))
            src = os.path.join(BASE, best["local_original"].replace("/", os.sep))
            with Image.open(src) as pil_raw:
                pil_clean = crop_clean_card_from_1024_sidebar(pil_raw.convert("RGB"))
                dw, dh = pil_clean.size
                primary_w, primary_h = dw, dh
                detail_fname = f"{slug}-01.webp"
                pil_clean.save(os.path.join(DETAIL_DIR, detail_fname), format="WEBP", quality=92, method=6)
                detail_paths.append(f"/images/decorex/detail/{detail_fname}")
                pil_clean.save(os.path.join(CARD_DIR, f"{slug}.webp"), format="WEBP", quality=90, method=6)
                primary_card_path = f"/images/decorex/card/{slug}.webp"
                used_cropped_fallback = True

        # Honest quality tier (NEVER call <1000px "hd" if we want strict >=1000px HD vs "high" 769-999px!)
        min_dim = min(primary_w, primary_h)
        if min_dim >= 1000:
            q_tier = "hd"
        elif min_dim >= 600:
            q_tier = "high"
        else:
            q_tier = "thumbnail"

        upgraded_by_db_id[db_prod["id"]] = {
            "image": detail_paths[0],
            "cardImage": primary_card_path,
            "gallery": detail_paths,
            "imageQuality": q_tier,
            "imageWidth": primary_w,
            "imageHeight": primary_h,
            "hasRealImage": True,
        }

        clean_manifest_products.append(
            {
                "shop": entry["shop"],
                "item_id": item_id,
                "db_id": db_prod["id"],
                "db_code": db_prod["code"],
                "slug": slug,
                "name": db_prod["name"],
                "imageQuality": q_tier,
                "primaryResolution": f"{primary_w}x{primary_h}",
                "cleanAlbumCount": len(detail_paths),
                "croppedCleanFromSidebar": used_cropped_fallback,
                "cardWebp": primary_card_path,
                "detailAlbumWebp": detail_paths,
                "originalsArchived": [im["local_original"] for im in imgs],
            }
        )

    # 3. Update ALL 239 products in decorexProducts.json (keep 100% of prices/variants/metadata untouched!)
    counts = {"hd": 0, "high": 0, "thumbnail": 0, "placeholder": 0}
    for p in db:
        if p["id"] in upgraded_by_db_id:
            u = upgraded_by_db_id[p["id"]]
            p["image"] = u["image"]
            p["cardImage"] = u["cardImage"]
            p["gallery"] = u["gallery"]
            p["imageQuality"] = u["imageQuality"]
            p["imageWidth"] = u["imageWidth"]
            p["imageHeight"] = u["imageHeight"]
            p["hasRealImage"] = True
            counts[u["imageQuality"]] += 1
        elif p.get("hasRealImage"):
            # Restore UNTOUCHED native Excel thumbnail -> native WebP (ZERO upscaling, ZERO AI!)
            slug = p["slug"]
            raw_jpg = os.path.join(RAW_EXCEL_DIR, f"{slug}.jpg")
            if os.path.exists(raw_jpg):
                with Image.open(raw_jpg) as pil_raw:
                    rgb = pil_raw.convert("RGB")
                    rw, rh = rgb.size
                    thumb_fname = f"{slug}.webp"
                    rgb.save(os.path.join(THUMB_DIR, thumb_fname), format="WEBP", quality=92, method=6)
                    thumb_url = f"/images/decorex/thumb/{thumb_fname}"
                    p["image"] = thumb_url
                    p["cardImage"] = thumb_url
                    p["gallery"] = [thumb_url]
                    p["imageQuality"] = "thumbnail"
                    p["imageWidth"] = rw
                    p["imageHeight"] = rh
                    counts["thumbnail"] += 1
            else:
                p["cardImage"] = p["image"]
                p["imageQuality"] = "placeholder"
                p["imageWidth"] = 0
                p["imageHeight"] = 0
                counts["placeholder"] += 1
        else:
            # 30 products missing cover in Excel -> keep existing curated studio category image honestly labeled
            p["cardImage"] = p["image"]
            p["imageQuality"] = "placeholder"
            p["imageWidth"] = 1024
            p["imageHeight"] = 1024
            counts["placeholder"] += 1

    with open(DB_JSON, "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)

    final_manifest = {
        "summary": {
            "totalCatalogProducts": len(db),
            "upgradedFromPartnerCDN": len(upgraded_by_db_id),
            "tierCounts": counts,
            "totalCleanWebpAlbumPhotos": sum(x["cleanAlbumCount"] for x in clean_manifest_products),
            "pendingPartnerHdProducts": len(db) - len(upgraded_by_db_id),
            "aiUpscalingUsed": False,
            "aiImageGenerationUsed": False,
            "shopeeBypassUsed": False,
        },
        "upgradedProducts": clean_manifest_products,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(final_manifest, f, ensure_ascii=False, indent=2)

    print("SYNC COMPLETE!")
    print(json.dumps(final_manifest["summary"], indent=2))
    for item in clean_manifest_products:
        print(
            f"  [{item['imageQuality'].upper():4s}] {item['slug']} ({item['db_code']}): "
            f"{item['primaryResolution']} | album={item['cleanAlbumCount']} ảnh WebP sạch"
        )


if __name__ == "__main__":
    main()
