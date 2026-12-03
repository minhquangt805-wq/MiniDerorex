r"""
Integrate C:\Users\Bach\Downloads\DecoreX_248_Anh_Da_Tang_Net.zip into DecoreX project.

Follows README instructions verbatim:
- Reads decorex_image_mapping.json inside DecoreX_248_Anh_Da_Tang_Net.zip
- Extracts card/ and detail/ into public/images/decorex/enhanced/ keeping exact relative paths
- NEVER deletes any original images in data-import/ or public/images/decorex/{card,detail,thumb}
- Updates ONLY image URLs & image metadata in src/data/decorexProducts.json
- NEVER modifies prices, SKUs, codes, variants, stock, or product counts (exact 240 products / 2,807 variants preserved)
- Keeps all 31 products without real images honestly marked imageQuality="missing" (zero placeholders)
"""
import json
import os
import zipfile

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len"
Z1_PATH = r"C:\Users\Bach\Downloads\DecoreX_248_Anh_Da_Tang_Net.zip"
MEDIA_OUT = os.path.join(BASE, "public", "images", "decorex", "enhanced")
DB_JSON = os.path.join(BASE, "src", "data", "decorexProducts.json")
MANIFEST_COPY = os.path.join(BASE, "data-import", "decorex_248_enhanced_mapping.json")


def main():
    if not os.path.exists(Z1_PATH):
        raise FileNotFoundError(f"Missing ZIP: {Z1_PATH}")

    os.makedirs(MEDIA_OUT, exist_ok=True)

    extracted = 0
    with zipfile.ZipFile(Z1_PATH, "r") as zf:
        mapping = json.loads(zf.read("decorex_image_mapping.json").decode("utf-8"))
        with open(MANIFEST_COPY, "w", encoding="utf-8") as mf:
            json.dump(mapping, mf, ensure_ascii=False, indent=2)

        for info in zf.infolist():
            if info.is_dir():
                continue
            fn = info.filename.replace("\\", "/")
            if not (fn.startswith("card/") or fn.startswith("detail/")):
                continue
            dest = os.path.join(MEDIA_OUT, *fn.split("/"))
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(dest, "wb") as out_f:
                out_f.write(zf.read(info.filename))
            extracted += 1

    print(f"Extracted {extracted} sharpened WebP files to {MEDIA_OUT}")

    # Index mapping by product_id and code for exact 1-to-1 matching
    by_pid = {}
    by_code = {}
    for entry in mapping.get("products_with_images", []):
        by_pid[entry["product_id"]] = entry
        by_code[entry["code"]] = entry

    with open(DB_JSON, encoding="utf-8") as f:
        products = json.load(f)

    assert len(products) == 240, f"Expected 240 products, got {len(products)}"
    before_variants = sum(len(p.get("variants") or []) for p in products)

    updated_native_hd = 0
    updated_enhanced_thumb = 0
    kept_missing = 0
    verified_files = 0
    total_album_photos = 0

    for p in products:
        m = by_pid.get(p["id"]) or by_code.get(p["code"])
        if not m:
            # Must be one of the 31 products without real images
            p["hasRealImage"] = False
            p["image"] = ""
            p["cardImage"] = ""
            p["gallery"] = []
            p["imageQuality"] = "missing"
            p["imageWidth"] = 0
            p["imageHeight"] = 0
            kept_missing += 1
            continue

        rec_cover = m.get("recommended_cover") or {}
        det_cover = rec_cover.get("detail") or {}
        crd_cover = rec_cover.get("card") or {}

        det_rel = det_cover.get("path", "").replace("\\", "/")
        crd_rel = crd_cover.get("path", "").replace("\\", "/")
        if not det_rel or not crd_rel:
            raise RuntimeError(f"Missing recommended_cover paths for {p['code']}")

        det_abs = os.path.join(MEDIA_OUT, *det_rel.split("/"))
        crd_abs = os.path.join(MEDIA_OUT, *crd_rel.split("/"))
        if not os.path.isfile(det_abs) or not os.path.isfile(crd_abs):
            raise RuntimeError(f"Extracted file missing for {p['code']}: {det_abs} / {crd_abs}")
        verified_files += 2

        det_url = f"/images/decorex/enhanced/{det_rel}"
        crd_url = f"/images/decorex/enhanced/{crd_rel}"

        # Build clean deduplicated album starting with recommended_cover.detail
        album_urls = [det_url]
        seen_sha = {det_cover.get("sha256")}
        seen_paths = {det_rel}

        for item in m.get("album") or []:
            d = item.get("detail") or {}
            rel = d.get("path", "").replace("\\", "/")
            sha = d.get("sha256")
            if not rel or rel in seen_paths:
                continue
            if sha and sha in seen_sha:
                continue
            # Prefer clean photos in gallery unless it's the only one
            if item.get("known_promo_or_text") is True and len(m.get("album") or []) > 1:
                continue
            abs_p = os.path.join(MEDIA_OUT, *rel.split("/"))
            if not os.path.isfile(abs_p):
                raise RuntimeError(f"Album file missing for {p['code']}: {abs_p}")
            seen_paths.add(rel)
            if sha:
                seen_sha.add(sha)
            album_urls.append(f"/images/decorex/enhanced/{rel}")

        w = int(det_cover.get("width") or 0)
        h = int(det_cover.get("height") or 0)
        status = m.get("cover_quality_status") or ""

        if status == "native_high_resolution_optimized":
            quality = "hd" if min(w, h) >= 1000 else "high"
            updated_native_hd += 1
        else:
            quality = "enhanced"
            updated_enhanced_thumb += 1

        p["hasRealImage"] = True
        p["image"] = det_url
        p["cardImage"] = crd_url
        p["gallery"] = album_urls
        p["imageQuality"] = quality
        p["imageWidth"] = w
        p["imageHeight"] = h
        total_album_photos += len(album_urls)

    after_variants = sum(len(p.get("variants") or []) for p in products)
    assert len(products) == 240, "Product count changed!"
    assert before_variants == after_variants == 2807, f"Variant count changed: {before_variants} -> {after_variants}"
    assert updated_native_hd == 12, f"Expected 12 native HD, got {updated_native_hd}"
    assert updated_enhanced_thumb == 197, f"Expected 197 enhanced thumbs, got {updated_enhanced_thumb}"
    assert kept_missing == 31, f"Expected 31 missing, got {kept_missing}"

    with open(DB_JSON, "w", encoding="utf-8") as f:
        json.dump(products, f, ensure_ascii=False, indent=2)

    print("SUCCESSFULLY INTEGRATED ENHANCED IMAGES:")
    print(f"  Products preserved: {len(products)} | Variants preserved: {after_variants}")
    print(f"  Native HD products (1000px+/800px+): {updated_native_hd}")
    print(f"  Enhanced thumbnail products (640px card / ~950px detail): {updated_enhanced_thumb}")
    print(f"  Honest missing-photo products (no placeholders): {kept_missing}")
    print(f"  Total clean gallery photos linked: {total_album_photos}")


if __name__ == "__main__":
    main()
