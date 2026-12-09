import argparse, json, re, unicodedata, zipfile
from collections import Counter
from io import BytesIO
from pathlib import Path
from urllib.parse import urlparse
import sys
sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image, ImageOps

WORK = Path(__file__).resolve().parents[2]
ROOT = WORK.parent
REPO = WORK / "MiniDerorex-checkout"
DATA = REPO / "src/data/decorexProducts.json"
MAP = REPO / "data-import/partner-variant-image-mapping.json"
FULL_DETAILS = WORK / "full-details.json"
SHOPS = {
    "Len Handmade ND": ("len-handmade-nd", WORK / "manifest.json", ROOT / "outputs/Len_Handmade_ND_anh_Shopee.zip"),
    "Vườn Hoa Len": ("vuon-hoa-len", WORK / "vuon_hoa_len/manifest.json", ROOT / "outputs/vuon_hoa_len/Vuon_Hoa_Len_anh_goc.zip"),
    "Mây Flower & Gift": ("may-flower-gift", WORK / "mayflowergift/manifest.json", ROOT / "outputs/mayflowergift/Mayflowergift_anh_goc.zip"),
}

def norm(value):
    value = unicodedata.normalize("NFD", str(value or "").lower().replace("đ", "d"))
    value = "".join(c for c in value if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", value).strip()

def image_key(url):
    if not url:
        return None
    return urlparse(str(url)).path.rsplit("/", 1)[-1].split("@", 1)[0] or None

def get_item(product):
    source_item_id = re.search(r"(\d{10,})$", str(product.get("sourceItemId", "")))
    if source_item_id:
        return source_item_id.group(1)
    for value in (product.get("code", ""), product.get("id", "")):
        match = re.search(r"(\d{10,})$", str(value))
        if match:
            return match.group(1)
    return None

def archive_photo(item, key, photos, images, zip_names):
    for record in (photos.get(key), images.get(key)):
        if not record:
            continue
        path = record.get("archivePath") or record.get("archiveReference")
        if path:
            path = str(path).replace("\\", "/").lstrip("./").lower()
            if path in zip_names:
                return zip_names[path]
        order = record.get("order")
        if order is not None:
            stem = f"{item}_{int(order):02d}".lower()
            for candidate in zip_names.values():
                p = Path(candidate)
                if p.parent.name == item and p.stem.lower() == stem:
                    return candidate
            for suffix in (".jpg", ".jpeg", ".png", ".webp"):
                local_photo = WORK / "photos" / f"{stem}{suffix}"
                if local_photo.exists():
                    return str(local_photo.resolve())
    return None

def output_for(slug, item, source_path):
    match = re.search(r"_(\d+)$", Path(source_path).stem)
    if not match:
        return None
    number = int(match.group(1))
    target = REPO / "public/images/decorex/partner-originals" / slug / f"{item}-{number:02d}.webp"
    return target, "/" + target.relative_to(REPO / "public").as_posix(), number

def write_webp(raw, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(BytesIO(raw)) as source:
        source.load()
        icc = source.info.get("icc_profile")
        image = ImageOps.exif_transpose(source)
        image.load()
        if image.mode not in ("RGB", "RGBA"):
            image = image.convert("RGB")
        opts = {"format": "WEBP", "quality": 96, "method": 6}
        if icc:
            opts["icc_profile"] = icc
        image.save(target, **opts)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    products = json.loads(DATA.read_text(encoding="utf-8"))
    mapping_doc = json.loads(MAP.read_text(encoding="utf-8"))
    full_details = json.loads(FULL_DETAILS.read_text(encoding="utf-8")) if FULL_DETAILS.exists() else []
    full_details_by_id = {str(row.get("id")): row for row in full_details}
    records = {str(r.get("variantId")): r for r in mapping_doc.get("mappings", []) if r.get("variantId")}
    assignments, touched, assets = [], set(), {}
    stats = {name: Counter() for name in SHOPS}

    for supplier, (slug, manifest_path, archive_path) in SHOPS.items():
        if not manifest_path.exists() or not archive_path.exists():
            continue
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        manifest_by_id = {str(row.get("id")): row for row in manifest}
        with zipfile.ZipFile(archive_path) as archive:
            zip_names = {n.replace("\\", "/").lstrip("./").lower(): n for n in archive.namelist() if not n.endswith("/")}
            for product in products:
                if product.get("supplier") != supplier:
                    continue
                item = get_item(product)
                source = manifest_by_id.get(item or "")
                if not source:
                    stats[supplier]["unmatched_products"] += 1
                    continue
                groups = source.get("groups") or source.get("variantGroups") or []
                detail_source = full_details_by_id.get(item or "")
                if not groups and detail_source:
                    groups = detail_source.get("groups") or detail_source.get("variantGroups") or []
                    if groups:
                        stats[supplier]["full_details_groups_used"] += 1
                if not groups:
                    stats[supplier]["products_without_groups"] += 1
                    continue
                photo_rows, image_rows = source.get("photos") or [], source.get("images") or []
                photos = {image_key(x.get("url")): x for x in photo_rows if image_key(x.get("url"))}
                images = {image_key(x.get("url")): x for x in image_rows if image_key(x.get("url"))}
                prepared_groups = []
                for gi, group in enumerate(groups):
                    prepared = []
                    for option in group.get("options") or []:
                        url = option.get("img") or option.get("image")
                        key = image_key(url)
                        source_path = archive_photo(item, key, photos, images, zip_names) if key else None
                        output = output_for(slug, item, source_path) if source_path else None
                        if key and not output:
                            stats[supplier]["options_without_archive_photo"] += 1
                        prepared.append({
                            "name": norm(option.get("name")), "original_name": option.get("name"),
                            "key": key, "url": url, "source_path": source_path,
                            "output": output, "group_index": gi,
                        })
                    prepared_groups.append(prepared)

                product_matches = 0
                for variant in product.get("variants") or []:
                    variant_name = norm(variant.get("name"))
                    hits = []
                    for group in prepared_groups:
                        group_hits = [
                            option for option in group
                            if option["name"]
                            and f" {option['name']} " in f" {variant_name} "
                            and option["key"]
                        ]
                        if group_hits:
                            specificity = max(
                                (len(option["name"].split()), len(option["name"]))
                                for option in group_hits
                            )
                            hits.extend(
                                option for option in group_hits
                                if (len(option["name"].split()), len(option["name"])) == specificity
                            )
                    keys = {option["key"] for option in hits}
                    if not hits:
                        stats[supplier]["variants_without_matching_option"] += 1
                        continue
                    if len(keys) != 1:
                        stats[supplier]["ambiguous_variants"] += 1
                        continue
                    key = next(iter(keys))
                    option = next((x for x in hits if x["output"]), None)
                    if not option:
                        stats[supplier]["variants_without_archive_photo"] += 1
                        continue
                    group = prepared_groups[option["group_index"]]
                    shared = len({x["name"] for x in group if x["key"] == key}) > 1
                    target, public_path, number = option["output"]
                    old_path = variant.get("image")
                    if shared and old_path and old_path != public_path:
                        stats[supplier]["shared_photo_preserved_existing"] += 1
                        continue
                    if old_path and old_path != public_path:
                        stats[supplier]["overwrote_existing"] += 1
                    if not old_path:
                        stats[supplier]["new_assignments"] += 1
                    if shared:
                        stats[supplier]["shared_photo_assignments"] += 1
                    variant["image"] = public_path
                    touched.add(product.get("id"))
                    product_matches += 1
                    assets[(supplier, item, number)] = (option["source_path"], target)
                    assignments.append({
                        "supplier": supplier, "productId": product.get("id"),
                        "productCode": product.get("code"), "productName": product.get("name"),
                        "itemId": item, "variantId": variant.get("id"),
                        "variantName": variant.get("name"),
                        "method": "partner-manifest-option-image-shared" if shared else "partner-manifest-option-image",
                        "sourceManifest": manifest_path.name, "sourceGroup": groups[option["group_index"]].get("name"),
                        "sourceOption": option["original_name"], "sourceImageUrl": option["url"],
                        "sourceArchivePath": option["source_path"], "imagePath": public_path,
                        "previousImagePath": old_path if old_path != public_path else None,
                    })
                if product_matches:
                    stats[supplier]["products_with_variant_image_match"] += 1

    for supplier, counts in stats.items():
        print(supplier, json.dumps(dict(counts), ensure_ascii=False, sort_keys=True))
    print("total assignments", len(assignments))
    print("products affected", len(touched))
    print("unique source assets", len(assets))
    if not args.apply:
        return

    for supplier, (_, _, archive_path) in SHOPS.items():
        selected = [(src, dst) for (shop, _, _), (src, dst) in assets.items() if shop == supplier]
        if not selected:
            continue
        with zipfile.ZipFile(archive_path) as archive:
            for source_path, target in selected:
                if not target.exists():
                    source_file = Path(source_path)
                    raw = source_file.read_bytes() if source_file.is_absolute() else archive.read(source_path)
                    write_webp(raw, target)

    for record in assignments:
        records[str(record["variantId"])] = record
    mapping_doc["mappings"] = sorted(records.values(), key=lambda x: (x.get("supplier", ""), x.get("itemId", ""), x.get("variantName", "")))
    by_supplier, by_method = Counter(), Counter()
    mapped_products, image_paths = set(), set()
    image_count, unmapped_colors = 0, 0
    colors = {"do", "hong", "tim", "vang", "cam", "xanh", "trang", "den", "nau", "kem"}
    for product in products:
        for variant in product.get("variants") or []:
            if variant.get("image"):
                image_count += 1
                by_supplier[product.get("supplier", "")] += 1
                mapped_products.add(product.get("id"))
                image_paths.add(variant["image"])
            elif set(norm(variant.get("name")).split()) & colors:
                unmapped_colors += 1
    for record in mapping_doc["mappings"]:
        by_method[record.get("method", "unknown")] += 1
    image_bytes = sum((REPO / "public" / path.lstrip("/")).stat().st_size for path in image_paths if (REPO / "public" / path.lstrip("/")).exists())
    previous_summary = mapping_doc.get("summary", {})
    mapping_doc["summary"] = {
        **previous_summary, "productsWithVariantImages": len(mapped_products),
        "variantImagesAdded": image_count, "bySupplier": dict(by_supplier),
        "byMethod": dict(by_method), "unmappedColorVariants": unmapped_colors,
        "mappedImageFiles": len(image_paths), "mappedImageBytes": image_bytes,
        "partnerManifestAssignmentsThisRun": len(assignments),
        "partnerManifestProductsAffectedThisRun": len(touched),
        "partnerManifestSharedAssignmentsThisRun": sum("shared" in x["method"] for x in assignments),
    }
    backup = WORK / "decorexProducts.before-exact-mappings.json"
    if not backup.exists():
        backup.write_bytes(DATA.read_bytes())
    DATA.write_text(json.dumps(products, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    MAP.write_text(json.dumps(mapping_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote product image references and the mapping audit manifest")

if __name__ == "__main__":
    main()


