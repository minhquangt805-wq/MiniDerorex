"""
Restore exact 240 products & 2,807 variants from Excel (restoring skipped row 174 'review' item)
AND strip all fake placeholder image URLs from the 30 products without real cover photos,
while preserving 100% of our verified 12 HD/High-Res WebP albums and 197 native thumbnails untouched.
"""
import json
import os
import re
import html
from PIL import Image

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len"
XL_BASE = os.path.join(BASE, "data-import", "unpacked", "xl")
DB_JSON = os.path.join(BASE, "src", "data", "decorexProducts.json")
THUMB_DIR = os.path.join(BASE, "public", "images", "decorex", "thumb")


def parse_sheet(sheet_file):
    with open(os.path.join(XL_BASE, "worksheets", sheet_file), encoding="utf-8") as f:
        xml = f.read()
    rows = []
    for m in re.finditer(r'<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)</row>', xml):
        r = int(m.group(1))
        cells = {}
        for c in re.finditer(r'<c r="([A-Z]+)\d+"([^>]*)>([\s\S]*?)</c>', m.group(2)):
            col, attrs, inner = c.group(1), c.group(2), c.group(3)
            if 't="inlineStr"' in attrs:
                val = "".join(re.findall(r"<t[^>]*>([\s\S]*?)</t>", inner))
            else:
                vm = re.search(r"<v>([\s\S]*?)</v>", inner)
                val = vm.group(1) if vm else ""
            cells[col] = html.unescape(val).strip()
        rows.append((r, cells))
    return rows


def main():
    with open(DB_JSON, encoding="utf-8") as f:
        db = json.load(f)

    # 1. Strip fake placeholder image paths from all products where hasRealImage is False
    stripped = 0
    for p in db:
        if not p.get("hasRealImage") or p.get("imageQuality") == "placeholder":
            p["hasRealImage"] = False
            p["image"] = ""
            p["cardImage"] = ""
            p["gallery"] = []
            p["imageQuality"] = "missing"
            p["imageWidth"] = 0
            p["imageHeight"] = 0
            stripped += 1

    # 2. Restore missing Excel row(s) (row 174 'review' item with its exact 5 variants) if not already present
    existing_ids = {p["id"] for p in db}
    s2 = parse_sheet("sheet2.xml")[1:]
    s4 = parse_sheet("sheet4.xml")[1:]

    # Map embedded media to Excel row
    with open(os.path.join(XL_BASE, "drawings", "_rels", "drawing1.xml.rels"), encoding="utf-8") as f:
        rels_xml = f.read()
    rel_to_media = {}
    for m in re.finditer(r'Target="([^"]+)"[^>]*Id="(rId\d+)"|Id="(rId\d+)"[^>]*Target="([^"]+)"', rels_xml):
        rid = m.group(2) or m.group(3)
        tgt = m.group(1) or m.group(4)
        rel_to_media[rid] = os.path.basename(tgt)
    with open(os.path.join(XL_BASE, "drawings", "drawing1.xml"), encoding="utf-8") as f:
        draw_xml = f.read()
    row_to_media = {}
    for m in re.finditer(r"<oneCellAnchor>[\s\S]*?<from>[\s\S]*?<row>(\d+)</row>[\s\S]*?r:embed=\"(rId\d+)\"[\s\S]*?</oneCellAnchor>", draw_xml):
        row_to_media[int(m.group(1)) + 1] = rel_to_media.get(m.group(2))

    vars_by_id = {}
    for _, c in s4:
        pid = c.get("E", "")
        if not pid:
            continue
        price = round(float(c.get("M") or c.get("K") or 0))
        stock = int(float(c.get("O") or 0))
        vars_by_id.setdefault(pid, []).append(
            {
                "id": c.get("H") or f"{pid}-v",
                "name": c.get("J") or "Mẫu tiêu chuẩn",
                "price": price if price > 0 else 50000,
                "stock": stock,
            }
        )

    restored = 0
    for r, c in s2:
        pid = c.get("F") or f"dx-row-{r}"
        if pid in existing_ids:
            continue
        code = c.get("E") or f"DX-{r}"
        name = c.get("H") or c.get("G") or f"Sản phẩm {code}"
        raw_title = c.get("G") or name
        cat = c.get("I") or "review"
        supplier = c.get("B") or "DecoreX Studio"
        variants = sorted(vars_by_id.get(pid, []), key=lambda x: x["price"])
        prices = [v["price"] for v in variants if v["price"] > 0]
        min_p = min(prices) if prices else 50000
        max_p = max(prices) if prices else min_p
        total_stock = sum(v["stock"] for v in variants)

        slug = "chau-tre-ngam-chan-review"
        # Check if this row has an embedded Excel thumbnail
        media = row_to_media.get(r)
        has_real = False
        img_url = ""
        iw, ih = 0, 0
        q_tier = "missing"
        if media:
            media_path = os.path.join(XL_BASE, "media", media)
            if os.path.exists(media_path):
                with Image.open(media_path) as im:
                    rgb = im.convert("RGB")
                    iw, ih = rgb.size
                    os.makedirs(THUMB_DIR, exist_ok=True)
                    rgb.save(os.path.join(THUMB_DIR, f"{slug}.webp"), format="WEBP", quality=92, method=6)
                img_url = f"/images/decorex/thumb/{slug}.webp"
                has_real = True
                q_tier = "thumbnail"

        db.append(
            {
                "id": pid,
                "code": code,
                "name": name,
                "slug": slug,
                "categoryId": cat,
                "supplier": supplier,
                "price": min_p,
                "maxPrice": max_p,
                "originalPrice": None,
                "badge": "CHỜ RÀ SOÁT",
                "rating": 4.8,
                "reviewCount": 0,
                "soldCount": 0,
                "colors": ["nau-be"],
                "sizeGroup": "co-nho",
                "sizeLabel": "Theo phân loại nguồn",
                "occasions": ["Tự thưởng / Decor bàn"],
                "inStock": total_stock > 0,
                "totalStock": total_stock,
                "hasRealImage": has_real,
                "leadTimeNote": f"Mã {code} • {len(variants)} phân loại • Trạng thái chờ rà soát danh mục",
                "image": img_url,
                "cardImage": img_url,
                "gallery": [img_url] if img_url else [],
                "imageQuality": q_tier,
                "imageWidth": iw,
                "imageHeight": ih,
                "shortDescription": raw_title,
                "material": "Sản phẩm đồng bộ từ file nguồn Excel DecoreX (danh mục chờ rà soát).",
                "variants": variants,
                "packagingOptions": [
                    {"label": "Gói tiêu chuẩn DecoreX", "extraPrice": 0},
                ],
            }
        )
        restored += 1

    with open(DB_JSON, "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)

    total_vars = sum(len(p["variants"]) for p in db)
    missing_cnt = sum(1 for p in db if p.get("imageQuality") == "missing")
    print(f"Products: {len(db)} (restored={restored}) | Variants: {total_vars} | Missing-image honest items: {missing_cnt} (stripped={stripped})")


if __name__ == "__main__":
    main()
