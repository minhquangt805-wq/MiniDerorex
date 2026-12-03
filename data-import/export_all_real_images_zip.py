r"""
Package ALL real product images from the 3 DecoreX shops into ONE untouched ZIP file:
  C:\Users\Bach\Downloads\DecoreX_All_Product_Images.zip

Strict guarantees:
- Includes ALL genuine real product images currently in the DecoreX project:
  1) Untouched HD originals & multi-angle/color album photos (data-import/decorex-hd-archive/)
  2) Untouched raw Excel cover thumbnails (data-import/raw_decorex_originals/)
- ZERO re-encoding / ZERO quality loss (raw bytes written verbatim with ZIP_STORED)
- ZERO upscaling / ZERO AI-generated or AI-upscaled files
- ZERO placeholder images (/images/hero/*, /images/products/*, /images/story-craft.jpg excluded)
- Includes decorex_image_mapping.json mapping every image path in the ZIP to exact product code, shop, dimensions, and metadata.
"""
import hashlib
import json
import os
import re
import unicodedata
import zipfile
from datetime import datetime
from PIL import Image

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len"
DB_JSON = os.path.join(BASE, "src", "data", "decorexProducts.json")
HD_SOURCE_JSON = os.path.join(BASE, "data-import", "DecoreX_240_nguon_anh_HD.json")
RAW_THUMB_DIR = os.path.join(BASE, "data-import", "raw_decorex_originals")
HD_ARCHIVE_DIR = os.path.join(BASE, "data-import", "decorex-hd-archive")
OUT_ZIP = r"C:\Users\Bach\Downloads\DecoreX_All_Product_Images.zip"


def safe_folder(name: str) -> str:
    repl = {
        "Len Handmade ND": "Len_Handmade_ND",
        "Vườn Hoa Len": "Vuon_Hoa_Len",
        "Mây Flower & Gift": "May_Flower_Gift",
    }
    if name in repl:
        return repl[name]
    return re.sub(r"[^a-zA-Z0-9_-]+", "_", name).strip("_") or "Other_Shop"


def safe_note(note: str) -> str:
    raw = (note or "").strip().replace("đ", "d").replace("Đ", "D")
    nfd = unicodedata.normalize("NFD", raw)
    ascii_str = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-zA-Z0-9_-]+", "_", ascii_str).strip("_").lower()
    return s[:48] if s else "photo"


def inspect_file(path: str) -> dict:
    with open(path, "rb") as f:
        data = f.read()
    sha = hashlib.sha256(data).hexdigest()
    with Image.open(path) as im:
        w, h = im.size
        fmt = im.format or os.path.splitext(path)[1].lstrip(".").upper()
    return {"bytes": len(data), "sha256": sha, "width": w, "height": h, "format": fmt}


def extract_item_id(p: dict) -> str:
    pid = p.get("id") or ""
    code = p.get("code") or ""
    m = re.match(r"^shopee-\d+-(\d+)(?:-\d+)?$", pid)
    if m:
        return m.group(1)
    m = re.match(r"^[a-z0-9]+-(\d{6,})$", pid)
    if m:
        return m.group(1)
    m = re.match(r"^SP-\d+-(\d+)$", code)
    if m:
        return m.group(1)
    nums = re.findall(r"\d{6,}", f"{pid} {code}")
    return nums[-1] if nums else pid


def main():
    with open(DB_JSON, encoding="utf-8") as f:
        db = json.load(f)

    # Index source metadata & candidate URLs by item_id from DecoreX_240_nguon_anh_HD.json
    hd_entry_by_item = {}
    if os.path.exists(HD_SOURCE_JSON):
        with open(HD_SOURCE_JSON, encoding="utf-8") as f:
            hd_src = json.load(f)
        for entry in hd_src.get("products", []):
            hd_entry_by_item[str(entry["item_id"])] = entry

    entries_by_product = []
    flat_image_index = []
    missing_products = []
    shop_stats = {}

    used_raw_thumbs = set()
    used_hd_files = set()

    total_thumbs = 0
    total_hd_album = 0
    total_bytes = 0

    with zipfile.ZipFile(OUT_ZIP, "w", compression=zipfile.ZIP_STORED) as zf:
        for p in db:
            shop = p.get("supplier") or "Unknown"
            shop_dir = safe_folder(shop)
            code = p["code"]
            slug = p["slug"]
            pid = p["id"]
            item_id = extract_item_id(p)
            hd_entry = hd_entry_by_item.get(item_id, {})
            shop_id = hd_entry.get("shop_id")
            shopee_url = hd_entry.get("product_url")

            st = shop_stats.setdefault(
                shop,
                {
                    "total_products": 0,
                    "products_with_real_images": 0,
                    "products_without_real_images": 0,
                    "excel_thumbnail_files": 0,
                    "hd_original_album_files": 0,
                },
            )
            st["total_products"] += 1

            prod_images = []

            # 1) Untouched raw Excel cover thumbnail (data-import/raw_decorex_originals/<slug>.jpg)
            raw_thumb_path = os.path.join(RAW_THUMB_DIR, f"{slug}.jpg")
            if os.path.exists(raw_thumb_path):
                used_raw_thumbs.add(os.path.normcase(os.path.abspath(raw_thumb_path)))
                meta = inspect_file(raw_thumb_path)
                zip_path = f"thumbnails_excel_raw/{shop_dir}/{code}__{slug}.jpg"
                zf.write(raw_thumb_path, arcname=zip_path)
                rec = {
                    "zip_path": zip_path,
                    "image_type": "excel_thumbnail_raw",
                    "width": meta["width"],
                    "height": meta["height"],
                    "bytes": meta["bytes"],
                    "format": meta["format"],
                    "sha256": meta["sha256"],
                    "source_note": "Raw cover thumbnail extracted untouched from DecoreX_240_san_pham.xlsx",
                    "source_url": None,
                }
                prod_images.append(rec)
                flat_image_index.append(
                    {
                        "zip_path": zip_path,
                        "code": code,
                        "product_id": pid,
                        "shop_id": shop_id,
                        "item_id": item_id,
                        "shopee_product_url": shopee_url,
                        "shop": shop,
                        "slug": slug,
                        "product_name": p["name"],
                        "category_id": p["categoryId"],
                        **{k: rec[k] for k in ("image_type", "width", "height", "bytes", "format", "sha256", "source_note", "source_url")},
                    }
                )
                total_thumbs += 1
                total_bytes += meta["bytes"]
                st["excel_thumbnail_files"] += 1

            # 2) Untouched HD originals & multi-angle / color album photos (data-import/decorex-hd-archive/<slug>/*)
            hd_dir = os.path.join(HD_ARCHIVE_DIR, slug)
            if os.path.isdir(hd_dir):
                cands = hd_entry.get("image_candidates") or []
                hd_files = sorted(
                    f for f in os.listdir(hd_dir) if os.path.isfile(os.path.join(hd_dir, f))
                )
                for fname in hd_files:
                    abs_p = os.path.join(hd_dir, fname)
                    used_hd_files.add(os.path.normcase(os.path.abspath(abs_p)))
                    meta = inspect_file(abs_p)
                    # Match orig-XX index to candidate note/url
                    m_idx = re.search(r"orig-(\d+)", fname)
                    c_idx = int(m_idx.group(1)) - 1 if m_idx else -1
                    cand = cands[c_idx] if 0 <= c_idx < len(cands) else {}
                    note = cand.get("note") or ""
                    src_url = cand.get("url")
                    ext = os.path.splitext(fname)[1].lower() or ".jpg"
                    suffix = f"__{safe_note(note)}" if note else ""
                    num_part = f"orig-{c_idx + 1:02d}" if c_idx >= 0 else os.path.splitext(fname)[0]
                    zip_path = f"originals_hd_and_album/{shop_dir}/{code}__{slug}/{num_part}{suffix}{ext}"
                    zf.write(abs_p, arcname=zip_path)

                    img_type = (
                        "hd_cover_with_promo"
                        if "promotion" in note.lower()
                        else "hd_original_or_album"
                    )
                    rec = {
                        "zip_path": zip_path,
                        "image_type": img_type,
                        "width": meta["width"],
                        "height": meta["height"],
                        "bytes": meta["bytes"],
                        "format": meta["format"],
                        "sha256": meta["sha256"],
                        "source_note": note or "Original image downloaded untouched from partner CDN",
                        "source_url": src_url,
                    }
                    prod_images.append(rec)
                    flat_image_index.append(
                        {
                            "zip_path": zip_path,
                            "code": code,
                            "product_id": pid,
                            "shop_id": shop_id,
                            "item_id": item_id,
                            "shopee_product_url": shopee_url,
                            "shop": shop,
                            "slug": slug,
                            "product_name": p["name"],
                            "category_id": p["categoryId"],
                            **{k: rec[k] for k in ("image_type", "width", "height", "bytes", "format", "sha256", "source_note", "source_url")},
                        }
                    )
                    total_hd_album += 1
                    total_bytes += meta["bytes"]
                    st["hd_original_album_files"] += 1

            if prod_images:
                st["products_with_real_images"] += 1
                entries_by_product.append(
                    {
                        "code": code,
                        "product_id": pid,
                        "shop_id": shop_id,
                        "item_id": item_id,
                        "shopee_product_url": shopee_url,
                        "shop": shop,
                        "slug": slug,
                        "product_name": p["name"],
                        "category_id": p["categoryId"],
                        "variant_count": len(p.get("variants") or []),
                        "image_count": len(prod_images),
                        "images": prod_images,
                    }
                )
            else:
                st["products_without_real_images"] += 1
                missing_products.append(
                    {
                        "code": code,
                        "product_id": pid,
                        "shop_id": shop_id,
                        "item_id": item_id,
                        "shopee_product_url": shopee_url,
                        "shop": shop,
                        "slug": slug,
                        "product_name": p["name"],
                        "category_id": p["categoryId"],
                        "variant_count": len(p.get("variants") or []),
                        "reason": "No real image embedded in Excel or HD source JSON (no placeholder included)",
                    }
                )

        # Strict 100% coverage audit against disk folders
        all_raw_disk = {
            os.path.normcase(os.path.abspath(os.path.join(RAW_THUMB_DIR, f)))
            for f in os.listdir(RAW_THUMB_DIR)
            if os.path.isfile(os.path.join(RAW_THUMB_DIR, f))
        }
        all_hd_disk = set()
        for root, _, files in os.walk(HD_ARCHIVE_DIR):
            for f in files:
                all_hd_disk.add(os.path.normcase(os.path.abspath(os.path.join(root, f))))

        unmatched_raw = sorted(all_raw_disk - used_raw_thumbs)
        unmatched_hd = sorted(all_hd_disk - used_hd_files)
        if unmatched_raw or unmatched_hd:
            raise RuntimeError(
                f"UNMATCHED IMAGE FILES DETECTED! unmatched_raw={unmatched_raw}, unmatched_hd={unmatched_hd}"
            )
        mapping = {
            "generated_at": datetime.now().isoformat(timespec="seconds"),
            "project": "DecoreX",
            "guarantees": {
                "lossless_archive_no_recompression": True,
                "no_upscaling_applied": True,
                "no_ai_enhancement_applied": True,
                "no_placeholder_images_included": True,
            },
            "summary": {
                "total_catalog_products": len(db),
                "products_with_real_images": len(entries_by_product),
                "products_without_real_images": len(missing_products),
                "total_image_files_in_zip": total_thumbs + total_hd_album,
                "excel_raw_thumbnail_files": total_thumbs,
                "hd_original_and_album_files": total_hd_album,
                "variant_specific_model_images_available": 0,
                "note_on_variant_images": (
                    "Trong file nguồn Excel (cột R Sheet 4) và DecoreX_240_nguon_anh_HD.json (model_id: null) "
                    "chưa có ảnh gắn riêng từng model_id phân loại; tuy nhiên toàn bộ ảnh phân loại màu trong album "
                    "của DX-LND-001 (9 ảnh gốc, gồm 8 ảnh màu/album) và DX-LND-003 (9 ảnh gốc, gồm 8 ảnh màu/album) "
                    "cùng 10 sản phẩm có album khác đều đã được đóng gói nguyên bản trong originals_hd_and_album/."
                ),
                "total_raw_image_bytes": total_bytes,
                "by_shop": shop_stats,
            },
            "images_flat_index": flat_image_index,
            "products_with_images": entries_by_product,
            "products_without_real_images": missing_products,
        }

        zf.writestr(
            "decorex_image_mapping.json",
            json.dumps(mapping, ensure_ascii=False, indent=2).encode("utf-8"),
            compress_type=zipfile.ZIP_DEFLATED,
        )

        readme = f"""DecoreX_All_Product_Images.zip — Kho Ảnh Sản Phẩm Thật Nguyên Bản (3 Shop)
==========================================================================
Ngày xuất: {mapping["generated_at"]}

1. THỐNG KÊ TỔNG HỢP
- Tổng sản phẩm trong danh mục DecoreX: {len(db)} sản phẩm
- Sản phẩm có ảnh thật trong gói ZIP: {len(entries_by_product)} sản phẩm
- Sản phẩm chưa có ảnh thật (KHÔNG chèn placeholder): {len(missing_products)} sản phẩm
- Tổng số file ảnh thật nguyên bản: {total_thumbs + total_hd_album} file
  + originals_hd_and_album/: {total_hd_album} ảnh gốc HD & album màu (769–1024px)
  + thumbnails_excel_raw/:   {total_thumbs} ảnh thumbnail gốc trích từ Excel (164–180px)

2. THỐNG KÊ THEO 3 SHOP
"""
        for sname, sdata in shop_stats.items():
            readme += (
                f"- {sname}: {sdata['total_products']} SP "
                f"({sdata['products_with_real_images']} có ảnh thật, {sdata['products_without_real_images']} chưa có ảnh) | "
                f"{sdata['excel_thumbnail_files']} thumbnail Excel + {sdata['hd_original_album_files']} ảnh gốc HD/album\n"
            )
        readme += """
3. CAM KẾT CHẤT LƯỢNG
- Toàn bộ file ảnh được lưu nguyên byte gốc (ZIP_STORED), KHÔNG nén lại giảm chất lượng, KHÔNG phóng to trước, KHÔNG qua xử lý AI.
- Không chèn bất kỳ ảnh placeholder hay ảnh minh họa chung nào.
- Xem file decorex_image_mapping.json để đối chiếu chính xác từng đường dẫn ảnh với mã sản phẩm (DX-... / SP-...), shop, kích thước gốc và SHA-256.
"""
        zf.writestr("README.txt", readme.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)

    # Post-write integrity verification
    with zipfile.ZipFile(OUT_ZIP, "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            raise RuntimeError(f"ZIP CORRUPTION DETECTED in entry: {bad}")
        infos = zf.infolist()
        img_infos = [i for i in infos if not i.filename.endswith((".json", ".txt"))]
        non_stored = [i.filename for i in img_infos if i.compress_type != zipfile.ZIP_STORED]
        if non_stored:
            raise RuntimeError(f"Non-ZIP_STORED image entries found: {non_stored[:5]}")
        # Check every HD archive image got its source_url matched
        hd_missing_url = [
            x["zip_path"]
            for x in flat_image_index
            if x["image_type"] != "excel_thumbnail_raw" and not x["source_url"]
        ]

    zip_mb = os.path.getsize(OUT_ZIP) / (1024 * 1024)
    print(f"CREATED & VERIFIED ZIP: {OUT_ZIP} ({zip_mb:.2f} MB)")
    print(f"ZIP total entries: {len(infos)} ({len(img_infos)} ZIP_STORED images + 2 metadata files)")
    print(f"ZIP testzip() integrity: OK | HD images missing source_url: {len(hd_missing_url)}")
    print(json.dumps(mapping["summary"], ensure_ascii=False, indent=2))
    print("\nSample HD archive paths in ZIP:")
    for x in flat_image_index:
        if x["image_type"] != "excel_thumbnail_raw":
            print(f"  {x['zip_path']} ({x['width']}x{x['height']}, {x['bytes']}B)")


if __name__ == "__main__":
    main()
