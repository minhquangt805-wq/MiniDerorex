"""Import the archived Mây Flower & Gift items missing from the storefront.

Prices are the Shopee listing prices captured from the shop product cards.
The archived manifest does not contain model-level prices, so imported
variants inherit the listing price until exact model prices are available.
Run without --apply for a dry-run; use --apply to convert photos and append.
"""

import argparse
import itertools
import json
import re
import sys
import unicodedata
import zipfile
from collections import Counter
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps

sys.stdout.reconfigure(encoding="utf-8")

WORK = Path(__file__).resolve().parents[2]
REPO = WORK / "MiniDerorex-checkout"
MANIFEST_PATH = WORK / "mayflowergift" / "manifest.json"
PHOTO_DIR = WORK / "mayflowergift" / "photos"
ARCHIVE_PATH = WORK.parent / "outputs" / "mayflowergift" / "Mayflowergift_anh_goc.zip"
DATA_PATH = REPO / "src" / "data" / "decorexProducts.json"
IMAGE_DIR = REPO / "public" / "images" / "decorex" / "partner-originals" / "may-flower-gift"
PUBLIC_IMAGE_ROOT = REPO / "public"

# Shopee promotion prices displayed on the partner shop listing cards (VND).
SHOPEE_LISTING_PRICES_VND = {
    "45272660124": 115000,
    "48872529676": 160000,
    "55672202240": 195000,
    "54972477123": 145000,
    "54272068338": 245000,
    "46572653975": 135000,
    "42687217905": 115000,
    "53122503028": 355000,
    "51572856154": 345000,
    "47522840347": 185000,
    "42387340441": 170000,
    "28447207257": 800000,
    "42487207291": 309000,
    "48422498264": 185000,
    "44972562667": 165000,
    "55572039163": 260000,
    "50422534224": 249000,
    "41587228038": 40000,
    "51922427536": 525000,
    "50622459022": 115000,
    "53272515929": 175000,
    "48472128304": 295000,
    "56972178353": 175000,
    "56772752731": 185000,
    "45472142629": 375000,
    "47122666829": 206250,
    "57072600752": 225000,
    "46472138504": 175000,
    "26197203886": 95000,
    "47422565447": 257000,
    "44822085673": 85000,
    "45422235779": 275000,
    "52372581455": 250000,
    "46322505835": 95000,
    "50922028586": 95000,
    "45122803185": 655000,
    "46322235036": 255000,
    "48722052604": 210000,
    "42736947165": 99000,
    "45872850099": 415000,
    "42387373363": 50000,
}

# These two source items already exist under hand-written catalog codes.
# Keep their current product IDs and prices; only reconnect source photos.
MANUAL_PRODUCT_ALIASES = {
    "48872529676": "DX-MFG-004",
    "53122503028": "DX-MFG-005",
}

DISPLAY_NAMES = {
    "45272660124": "Set quà Noel cây thông len kèm charm",
    "48872529676": "Bó hoa hồng sáp dáng tròn",
    "55672202240": "Bó hoa hồng nhiều màu gói giấy",
    "54972477123": "Bó hoa Noel ông già tuyết móc len",
    "54272068338": "Cúp hoa tốt nghiệp chúc mừng ra trường",
    "46572653975": "Chậu cây Noel len mini mặt cười",
    "42687217905": "Hộp quà Noel cây thông len mini",
    "53122503028": "Bó hoa trà lụa đỏ dáng tròn",
    "51572856154": "Bó hoa len phối búp bê đội mũ",
    "47522840347": "Trái tim hoa hồng 3D kèm hộp quà",
    "42387340441": "Gấu hoa hồng Rose Bear",
    "28447207257": "Giỏ hoa len cao cấp Valentine",
    "42487207291": "Bó cẩm tú cầu lụa phối lan hồ điệp",
    "48422498264": "Chậu quà Noel len mini mặt cười",
    "44972562667": "Set quà Noel bó hoa len và túi cây thông",
    "55572039163": "Giỏ hoa hồng handmade phối nhiều loại hoa",
    "50422534224": "Bó hoa sáp mix hoa lụa dáng tròn",
    "41587228038": "Hộp quà Noel blind box 3 món len handmade",
    "51922427536": "Bộ hoa len Noel hình thú handmade",
    "50622459022": "Bó hoa Noel ốc quế ông già Noel đèn LED",
    "53272515929": "Cây thông Noel len mini kèm đèn LED",
    "48472128304": "Cúp hoa tốt nghiệp ong cá",
    "56972178353": "Bó hoa tốt nghiệp búp bê len đội mũ cử nhân",
    "56772752731": "Túi len đeo chéo hoa nổi mini",
    "45472142629": "Bó hoa tốt nghiệp búp bê len hoa hồng đỏ",
    "47122666829": "Bó hoa hồng sáp dáng tròn Hàn Quốc",
    "57072600752": "Túi len Noel đeo chéo mini",
    "46472138504": "Hoa hướng dương nhung đũa tốt nghiệp",
    "26197203886": "Bó hoa tốt nghiệp len nhung mix búp bê cử nhân",
    "47422565447": "Bó hoa trà ngọc lụa 35cm",
    "44822085673": "Bó hướng dương handmade kèm túi và thiệp",
    "45422235779": "Bó hoa tốt nghiệp búp bê len hướng dương",
    "52372581455": "Bó hoa trà lụa hồng thắt nơ",
    "46322505835": "Bó hoa len mini Noel hình thú",
    "50922028586": "Miếng lót ly trang trí bàn",
    "45122803185": "Bó cẩm chướng lụa phối cúc họa mi",
    "46322235036": "Hộp quà búp bê len kèm hoa",
    "48722052604": "Bó cúc họa mi len nhiều màu",
    "42736947165": "Hộp quà kẹp tóc Noel",
    "45872850099": "Cừu len nhung họa tiết cherry",
    "42387373363": "Móc khóa hoa 5 cánh may mắn",
}


def norm(value):
    value = unicodedata.normalize("NFD", str(value or "").lower().replace("đ", "d"))
    value = "".join(ch for ch in value if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", value).strip()


def slugify(value):
    return re.sub(r"\s+", "-", norm(value))


def image_key(url):
    return str(url or "").split("?", 1)[0].rstrip("/").rsplit("/", 1)[-1]


def category_for(name):
    text = norm(name)
    if any(word in text for word in ("tot nghiep", "cu nhan", "ra truong", "ky yeu")):
        return "grad"
    if any(word in text for word in ("cuu len", "thu bong", "rose bear", "gau hoa hong")):
        return "plush"
    if any(word in text for word in ("hop qua", "set qua", "blind box", "tui len", "kep toc")):
        return "gifts"
    if "moc khoa" in text:
        return "key"
    if any(word in text for word in ("cay thong", "chau ", "lot ly")):
        return "mini"
    if any(word in text for word in ("hoa sap", "hoa lua", "hoa tra", "hoa nghe thuat", "rose bear")):
        return "otherflower"
    if any(word in text for word in ("bo hoa", "gio hoa", "hoa len", "hoa hong", "hoa huong duong")):
        return "bouquet"
    return "gifts"


def size_for(name, groups):
    text = norm(name)
    cm_values = [int(value) for value in re.findall(r"(\d+)\s*cm", text)]
    if any(word in text for word in ("khong lo", "35cm", "40cm")) or (cm_values and max(cm_values) >= 40):
        return "bo-lon"
    if any(word in text for word in ("mini", "moc khoa", "lot ly", "1 bong")):
        return "mini"
    if any(word in text for word in ("chau ", "cay thong", "kep toc", "blind box")):
        return "co-nho"
    for group in groups:
        for option in group.get("options") or []:
            match = re.search(r"(\d+)\s*cm", norm(option.get("name")))
            if match and int(match.group(1)) >= 40:
                return "bo-lon"
    return "bo-vua"


def colors_for(groups, name):
    text = str(name or "").lower() + " " + " ".join(
        str(option.get("name") or "").lower()
        for group in groups
        for option in group.get("options") or []
    )
    colors = []
    rules = (
        ("kem-sua", ("kem", "trắng")),
        ("nau-be", ("nâu",)),
        ("hong-dat", ("hồng",)),
        ("vang-bo", ("vàng",)),
        ("xanh-bo", ("xanh lá", "xanhlá", "xanh bơ", "xanh rêu")),
        ("cam-dat", ("cam",)),
        ("do-ruou", ("đỏ",)),
        ("tim-pastel", ("tím",)),
    )
    for color_id, terms in rules:
        if any(term in text for term in terms):
            colors.append(color_id)
    return colors


def occasions_for(name):
    text = norm(name)
    occasions = []
    if "sinh nhat" in text:
        occasions.append("Sinh nhật")
    if any(word in text for word in ("tot nghiep", "cu nhan", "ra truong", "ky yeu")):
        occasions.append("Tốt nghiệp")
    if any(word in text for word in ("valentine", "nguoi yeu", "ky niem", "hen ho")):
        occasions.append("Kỷ niệm & Hẹn hò")
    if any(word in text for word in ("8 3", "20 10", "20 11")):
        occasions.append("Ngày lễ 8/3 - 20/10")
    if any(word in text for word in ("decor", "de ban", "lot ly", "moc khoa", "cay thong")):
        occasions.append("Tự thưởng / Decor bàn")
    return occasions or ["Sinh nhật"]


def material_for(name):
    text = norm(name)
    if "sap" in text and "lua" in text:
        return "Hoa sáp, hoa lụa và giấy gói"
    if "sap" in text:
        return "Hoa sáp và phụ kiện trang trí"
    if "lua" in text or "nhung dua" in text:
        return "Hoa lụa và phụ kiện trang trí"
    if "nhung" in text:
        return "Len nhung và phụ kiện trang trí"
    if "lot ly" in text:
        return "Sợi đan móc và vật liệu thủ công"
    if "len" in text or "moc" in text:
        return "Len handmade và phụ kiện trang trí"
    return "Chất liệu theo mô tả của cửa hàng"


def output_path(item_id, photo):
    order = int(photo.get("order") or 1)
    target = IMAGE_DIR / f"{item_id}-{order:02d}.webp"
    public_path = "/" + target.relative_to(PUBLIC_IMAGE_ROOT).as_posix()
    return target, public_path


def photo_source(photo, archive_names):
    filename = photo.get("file") or f'{photo.get("id")}_{int(photo.get("order") or 1):02d}.jpg'
    local = PHOTO_DIR / Path(filename).name
    if local.exists():
        return local, None
    archive_path = photo.get("archivePath") or photo.get("archiveReference")
    if archive_path:
        normalized = str(archive_path).replace("\\", "/").lstrip("./").lower()
        entry = archive_names.get(normalized)
        if entry:
            return None, entry
    raise FileNotFoundError(f'No original image found for {photo.get("file") or photo.get("url")}')


def variant_image_for(group, option, photo_by_url, variant_photos):
    url = option.get("img") or option.get("image") or ""
    row = photo_by_url.get(url)
    if row and row.get("isVariant"):
        return row
    group_name = norm(group.get("name"))
    option_name = norm(option.get("name"))
    for candidate in variant_photos:
        labels = norm(" ".join(candidate.get("labels") or []))
        if option_name and option_name in labels and (not group_name or group_name in labels):
            return candidate
    for candidate in variant_photos:
        labels = norm(" ".join(candidate.get("labels") or []))
        if option_name and option_name in labels:
            return candidate
    return None


def make_variants(item_id, groups, price, photo_by_url, variant_photos, photo_paths):
    usable_groups = []
    for group in groups:
        options = [option for option in (group.get("options") or []) if str(option.get("name") or "").strip()]
        if options:
            usable_groups.append((group, options))
    if not usable_groups:
        return [{"id": f"mf-{item_id}-001", "name": "Mẫu mặc định", "price": price, "stock": 0}]

    combinations = itertools.product(*(options for _, options in usable_groups))
    variants = []
    for index, selected in enumerate(combinations, start=1):
        if len(selected) == 1:
            name = str(selected[0].get("name")).strip()
        else:
            name = " · ".join(
                f'{group.get("name", "Phân loại")}: {option.get("name", "")}'
                for (group, _), option in zip(usable_groups, selected)
            )
        variant = {"id": f"mf-{item_id}-{index:03d}", "name": name, "price": price, "stock": 0}
        for (group, _), option in zip(usable_groups, selected):
            photo = variant_image_for(group, option, photo_by_url, variant_photos)
            if photo:
                public_image = photo_paths.get(str(photo.get("url")))
                if public_image:
                    variant["image"] = public_image
                    break
        variants.append(variant)
    return variants


def build_product(source, archive_names):
    item_id = str(source["id"])
    price = SHOPEE_LISTING_PRICES_VND[item_id]
    photos = sorted(source.get("photos") or [], key=lambda row: int(row.get("order") or 0))
    if not photos:
        raise ValueError(f"Missing source photos for {item_id}")
    photo_by_url = {str(photo.get("url")): photo for photo in photos if photo.get("url")}
    photo_paths = {}
    gallery = []
    variant_photos = [photo for photo in photos if photo.get("isVariant")]
    for photo in photos:
        target, public_path = output_path(item_id, photo)
        photo_paths[str(photo.get("url"))] = public_path
        if not photo.get("isVariant"):
            gallery.append(public_path)
    cover = next((photo for photo in photos if "Ảnh đại diện" in (photo.get("labels") or [])), None)
    if cover is None:
        cover = next((photo for photo in photos if not photo.get("isVariant")), photos[0])
    _, cover_path = output_path(item_id, cover)
    groups = source.get("groups") or []
    variants = make_variants(item_id, groups, price, photo_by_url, variant_photos, photo_paths)
    source_name = re.sub(r"\s+", " ", str(source.get("name") or "")).strip()
    display_name = DISPLAY_NAMES.get(item_id, source_name)
    all_variant_names = " ".join(str(row.get("name") or "") for row in variants)
    size_group = size_for(source_name + " " + all_variant_names, groups)
    size_options = []
    for group in groups:
        if "size" in norm(group.get("name")) or "kich thuoc" in norm(group.get("name")) or "so luong" in norm(group.get("name")):
            size_options.extend(str(option.get("name")) for option in group.get("options") or [] if option.get("name"))
    size_label = ", ".join(dict.fromkeys(size_options)) if size_options else ("Mẫu nhiều lựa chọn" if len(variants) > 1 else "Mẫu tiêu chuẩn")
    dimensions = (int(cover.get("width") or 1024), int(cover.get("height") or 1024))
    return {
        "id": f"shopee-1938334436-{item_id}-0",
        "code": f"SP-1938334436-{item_id}",
        "sourceItemId": item_id,
        "sourceUrl": source.get("sourceUrl"),
        "name": display_name,
        "slug": f"{slugify(display_name)}-{item_id}",
        "categoryId": category_for(source_name),
        "supplier": "Mây Flower & Gift",
        "price": price,
        "maxPrice": max([variant["price"] for variant in variants], default=price),
        "originalPrice": None,
        "badge": None,
        "rating": 0,
        "reviewCount": 0,
        "soldCount": 0,
        "colors": colors_for(groups, source_name),
        "sizeGroup": size_group,
        "sizeLabel": size_label,
        "occasions": occasions_for(source_name),
        "inStock": True,
        "totalStock": 0,
        "hasRealImage": True,
        "leadTimeNote": "Mẫu handmade; vui lòng chọn đúng phân loại trước khi đặt.",
        "image": cover_path,
        "cardImage": cover_path,
        "gallery": gallery or [cover_path],
        "imageQuality": "hd" if min(dimensions) >= 900 else "high",
        "imageWidth": dimensions[0],
        "imageHeight": dimensions[1],
        "nativeImageWidth": dimensions[0],
        "nativeImageHeight": dimensions[1],
        "shortDescription": source_name,
        "material": material_for(source_name),
        "careTips": [
            "Dùng cọ mềm hoặc máy sấy chế độ gió mát để phủi bụi nhẹ.",
            "Tránh ngâm nước và tránh nắng gắt trực tiếp để giữ dáng, giữ màu.",
        ],
        "variants": variants,
        "packagingOptions": [{"label": "Gói quà tiêu chuẩn", "extraPrice": 0}],
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Convert original photos and append products")
    parser.add_argument(
        "--reconnect-aliases",
        action="store_true",
        help="Refresh photos for products that already use hand-written catalog codes",
    )
    args = parser.parse_args()

    products = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    existing_ids = {
        str(product.get("code", "")).rsplit("-", 1)[-1]
        for product in products
        if product.get("supplier") == "Mây Flower & Gift"
    }
    products_by_code = {product.get("code"): product for product in products}
    aliased_item_ids = {
        item_id
        for item_id, alias_code in MANUAL_PRODUCT_ALIASES.items()
        if alias_code in products_by_code
        and products_by_code[alias_code].get("supplier") == "Mây Flower & Gift"
    }
    missing = [
        row for row in manifest
        if str(row.get("id")) not in existing_ids
        and str(row.get("id")) not in aliased_item_ids
    ]
    alias_sources = [
        row for row in manifest
        if args.reconnect_aliases and str(row.get("id")) in aliased_item_ids
    ]
    missing_ids = {str(row.get("id")) for row in missing}
    without_price = sorted(missing_ids - set(SHOPEE_LISTING_PRICES_VND))
    if without_price:
        raise ValueError(f"Missing Shopee listing prices: {', '.join(without_price)}")
    if len(missing_ids) != len(missing):
        raise ValueError("Duplicate item IDs in the source manifest")

    archive_names = {}
    archive = None
    if ARCHIVE_PATH.exists():
        archive = zipfile.ZipFile(ARCHIVE_PATH)
        archive_names = {
            name.replace("\\", "/").lstrip("./").lower(): name
            for name in archive.namelist()
            if not name.endswith("/")
        }

    records = [build_product(row, archive_names) for row in missing]
    alias_updates = [
        (products_by_code[MANUAL_PRODUCT_ALIASES[str(source["id"])]], build_product(source, archive_names))
        for source in alias_sources
    ]
    duplicate_codes = {
        f"SP-1938334436-{imported['sourceItemId']}"
        for _, imported in alias_updates
    }
    duplicate_count = sum(
        1 for product in products
        if product.get("supplier") == "Mây Flower & Gift" and product.get("code") in duplicate_codes
    )
    manifest_by_id = {str(source["id"]): source for source in manifest}
    metadata_updates = []
    for product in products:
        if product.get("supplier") != "Mây Flower & Gift":
            continue
        item_id = str(product.get("sourceItemId") or product.get("code", "").rsplit("-", 1)[-1])
        source = manifest_by_id.get(item_id)
        if source and (
            product.get("sourceItemId") != item_id
            or product.get("sourceUrl") != source.get("sourceUrl")
        ):
            metadata_updates.append((product, item_id, source.get("sourceUrl")))
    output_jobs = []
    for source in [*missing, *alias_sources]:
        for photo in source.get("photos") or []:
            target, _ = output_path(str(source["id"]), photo)
            local, archive_entry = photo_source(photo, archive_names)
            if not target.exists():
                output_jobs.append((local, archive_entry, target))

    print(f"Manifest products: {len(manifest)}")
    print(f"Existing source-linked products: {len(manifest) - len(missing) - len(alias_sources)}")
    print(f"Missing products to add: {len(records)}")
    print(f"Existing manual products to reconnect to original photos: {len(alias_updates)}")
    print(f"Duplicate imported rows to remove: {duplicate_count}")
    print(f"Source references to attach: {len(metadata_updates)}")
    print(f"Original WebP files to create: {len(output_jobs)}")
    print(f"Shopee listing prices verified in map: {len(missing_ids & set(SHOPEE_LISTING_PRICES_VND))}")
    print(f"New variant options: {sum(len(row['variants']) for row in records)}")
    print(f"New variants with their own photo: {sum(1 for row in records for variant in row['variants'] if variant.get('image'))}")
    print("Products:")
    for row in records:
        print(f"  {row['code']} | {row['price']:,} VND | {row['categoryId']} | {row['name']}")
    if not args.apply:
        if archive:
            archive.close()
        return

    for local, archive_entry, target in output_jobs:
        target.parent.mkdir(parents=True, exist_ok=True)
        raw = local.read_bytes() if local else archive.read(archive_entry)
        with Image.open(BytesIO(raw)) as source:
            source.load()
            icc = source.info.get("icc_profile")
            image = ImageOps.exif_transpose(source)
            image.load()
            if image.mode not in ("RGB", "RGBA"):
                image = image.convert("RGB")
            options = {"format": "WEBP", "quality": 96, "method": 6}
            if icc:
                options["icc_profile"] = icc
            image.save(target, **options)
    if archive:
        archive.close()

    for target, imported in alias_updates:
        for field in (
            "image", "cardImage", "imageQuality", "imageWidth", "imageHeight",
            "nativeImageWidth", "nativeImageHeight", "hasRealImage", "sourceItemId", "sourceUrl",
        ):
            target[field] = imported[field]
        variant_gallery = [variant["image"] for variant in imported["variants"] if variant.get("image")]
        target["gallery"] = list(dict.fromkeys([*imported["gallery"], *variant_gallery]))
        for old_variant in target.get("variants") or []:
            old_variant["image"] = next(iter(variant_gallery), imported["image"])

    for product, item_id, source_url in metadata_updates:
        product["sourceItemId"] = item_id
        product["sourceUrl"] = source_url

    product_ids = {product.get("id") for product in products}
    if any(row["id"] in product_ids for row in records):
        raise ValueError("A product ID appeared in the catalog before write; refusing duplicate append")
    products.extend(records)
    if duplicate_codes:
        products = [
            product for product in products
            if not (product.get("supplier") == "Mây Flower & Gift" and product.get("code") in duplicate_codes)
        ]
    DATA_PATH.write_text(json.dumps(products, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"Updated {len(alias_updates)} existing products, removed {duplicate_count} duplicates, "
        f"appended {len(records)} products; catalog now has {len(products)} products."
    )


if __name__ == "__main__":
    main()
