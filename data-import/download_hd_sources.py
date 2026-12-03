"""
DecoreX Genuine HD Image Downloader & Verifier
- Downloads ONLY direct public CDN URLs listed in data-import/DecoreX_240_nguon_anh_HD.json
- NEVER scrapes shopee.vn HTML or bypasses access controls
- NEVER upscales small thumbnails or runs AI generation
- Saves untouched original files into data-import/decorex-hd-archive/<slug>/
- Records real native pixel dimensions, file size, and promo/voucher detection
"""
import hashlib
import json
import os
import urllib.request
import urllib.error
import numpy as np
from PIL import Image

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len"
HD_JSON = os.path.join(BASE, "data-import", "DecoreX_240_nguon_anh_HD.json")
DB_JSON = os.path.join(BASE, "src", "data", "decorexProducts.json")
ARCHIVE_DIR = os.path.join(BASE, "data-import", "decorex-hd-archive")
MANIFEST_OUT = os.path.join(BASE, "data-import", "decorex-hd-manifest.json")

os.makedirs(ARCHIVE_DIR, exist_ok=True)


def detect_promo_overlay(pil_img: Image.Image, note: str) -> list[str]:
    """Detect Shopee promotion banners / yellow Voucher Xtra / right voucher sidebar."""
    flags = []
    if "promotion" in (note or "").lower() or "voucher" in (note or "").lower():
        flags.append("note_marked_promotion")

    arr = np.asarray(pil_img.convert("RGB"))
    h, w, _ = arr.shape

    # 1. Yellow Voucher Xtra sticker in bottom-left
    bl = arr[int(h * 0.80) : h, 0 : int(w * 0.25), :]
    yellow = float(np.mean((bl[:, :, 0] > 210) & (bl[:, :, 1] > 180) & (bl[:, :, 2] < 95)))
    if yellow > 0.14:
        flags.append("yellow_voucher_bl")

    # 2. Len Handmade ND right-side -10% -10K -20K template sidebar
    rt = arr[int(h * 0.04) : int(h * 0.36), int(w * 0.67) : int(w * 0.97), :]
    rb = arr[int(h * 0.42) : int(h * 0.90), int(w * 0.67) : int(w * 0.96), :]
    r_bright = float(np.mean((rt[:, :, 0] > 212) & (rt[:, :, 1] > 206) & (rt[:, :, 2] > 200)))
    r_ink = float(np.mean((rb[:, :, 0] < 145) & (rb[:, :, 1] < 115) & (rb[:, :, 2] < 110)))
    mid = arr[int(h * 0.15) : int(h * 0.85), int(w * 0.63) : int(w * 0.66), :]
    seam = float(np.mean((mid[:, :, 0] > 205) & (mid[:, :, 1] > 200)))
    if r_bright > 0.68 and r_ink > 0.08 and seam > 0.55:
        flags.append("shopee_promo_sidebar")

    # 3. Red/orange Shopee campaign border frame along bottom edge
    bot_strip = arr[int(h * 0.88) : h, :, :]
    red_orange = float(np.mean((bot_strip[:, :, 0] > 200) & (bot_strip[:, :, 1] < 95) & (bot_strip[:, :, 2] < 70)))
    if red_orange > 0.28:
        flags.append("shopee_bottom_banner")

    return flags


def download_url(url: str, dst_base: str) -> tuple[str | None, str | None]:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "image/avif,image/webp,image/jpeg,image/png,*/*",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            if resp.status != 200:
                return None, f"HTTP {resp.status}"
            data = resp.read()
            ctype = (resp.headers.get("Content-Type") or "").lower()
            ext = ".jpg"
            if "png" in ctype:
                ext = ".png"
            elif "webp" in ctype:
                ext = ".webp"
            out_path = dst_base + ext
            with open(out_path, "wb") as f:
                f.write(data)
            return out_path, None
    except Exception as e:
        return None, str(e)


def main():
    with open(HD_JSON, encoding="utf-8") as f:
        hd = json.load(f)
    with open(DB_JSON, encoding="utf-8") as f:
        db = json.load(f)

    # Map item_id -> db product
    by_item = {}
    for p in db:
        parts = p["id"].split("-")
        item_id = parts[-1]
        by_item[item_id] = p

    results = []
    ok_count = 0
    hd_1000_count = 0
    clean_hd_count = 0
    fail_count = 0

    for entry in hd["products"]:
        cands = entry.get("image_candidates") or []
        if not cands:
            continue

        item_id = str(entry["item_id"])
        db_prod = by_item.get(item_id)
        slug = db_prod["slug"] if db_prod else f"item-{item_id}"
        prod_dir = os.path.join(ARCHIVE_DIR, slug)
        os.makedirs(prod_dir, exist_ok=True)

        downloaded = []
        for idx, cand in enumerate(cands, 1):
            url = cand["url"]
            note = cand.get("note", "")
            dst_base = os.path.join(prod_dir, f"orig-{idx:02d}")
            path, err = download_url(url, dst_base)
            if err or not path:
                fail_count += 1
                downloaded.append({"index": idx, "url": url, "note": note, "error": err})
                continue

            try:
                with open(path, "rb") as rf:
                    raw_bytes = rf.read()
                sha = hashlib.sha256(raw_bytes).hexdigest()[:16]
                with Image.open(path) as im:
                    w, h = im.size
                    fmt = im.format
                    promo_flags = detect_promo_overlay(im, note)
                ok_count += 1
                is_hd = min(w, h) >= 800
                is_1000 = min(w, h) >= 1000
                is_clean = len(promo_flags) == 0
                if is_1000:
                    hd_1000_count += 1
                if is_hd and is_clean:
                    clean_hd_count += 1

                downloaded.append(
                    {
                        "index": idx,
                        "url": url,
                        "note": note,
                        "status": cand.get("status", ""),
                        "local_original": os.path.relpath(path, BASE).replace("\\", "/"),
                        "width": w,
                        "height": h,
                        "format": fmt,
                        "bytes": len(raw_bytes),
                        "sha256": sha,
                        "is_hd": is_hd,
                        "is_1000": is_1000,
                        "promo_flags": promo_flags,
                        "is_clean": is_clean,
                    }
                )
            except Exception as e:
                fail_count += 1
                downloaded.append({"index": idx, "url": url, "note": note, "error": f"PIL error: {e}"})

        results.append(
            {
                "shop": entry["shop"],
                "shop_id": entry["shop_id"],
                "item_id": item_id,
                "db_id": db_prod["id"] if db_prod else None,
                "db_code": db_prod["code"] if db_prod else None,
                "slug": slug,
                "name": db_prod["name"] if db_prod else entry["name"],
                "images": downloaded,
            }
        )

    manifest = {
        "total_products_in_source_json": len(hd["products"]),
        "products_with_candidate_urls": len(results),
        "products_missing_hd_urls": len(hd["products"]) - len(results),
        "downloaded_ok": ok_count,
        "downloaded_failed": fail_count,
        "images_ge_1000px": hd_1000_count,
        "clean_hd_images": clean_hd_count,
        "products": results,
    }
    with open(MANIFEST_OUT, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(
        f"Downloaded OK: {ok_count}, Failed: {fail_count}, >=1000px: {hd_1000_count}, Clean HD: {clean_hd_count}"
    )
    for r in results:
        summary = [
            f"#{im['index']}:{im.get('width',0)}x{im.get('height',0)}({'CLEAN' if im.get('is_clean') else ','.join(im.get('promo_flags',[]))})"
            for im in r["images"]
            if "error" not in im
        ]
        print(f"  {r['slug']} ({r['db_code']}): {' | '.join(summary)}")


if __name__ == "__main__":
    main()
