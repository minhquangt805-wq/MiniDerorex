r"""Harmonize remaining DecoreX pages & components to the Mulberry Plum x Warm Ivory palette."""
import os

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len\src"

TARGETS = [
    r"components\BouquetBuilderStudio.tsx",
    r"components\ShopCatalogClient.tsx",
    r"components\ProductDetailClient.tsx",
    r"components\CartDrawer.tsx",
    r"components\QuickViewModal.tsx",
    r"components\SearchModal.tsx",
    r"components\Toast.tsx",
    r"app\dat-theo-yeu-cau\page.tsx",
    r"app\san-pham\page.tsx",
    r"app\gio-hang\page.tsx",
    r"app\thanh-toan\page.tsx",
    r"app\cau-chuyen\page.tsx",
    r"app\goc-dan-moc\page.tsx",
    r"app\goc-dan-moc\[slug]\page.tsx",
    r"app\lien-he\page.tsx",
]

# Exact hex token mapping: old espresso/beige -> new editorial mulberry plum/warm ivory
MAP = [
    ("#2C241E", "#4A193C"),
    ("#46382E", "#36102B"),
    ("#B87D5B", "#7A3B63"),
    ("#FAF7F2", "#FBF6F0"),
    ("#FFFDF9", "#FFFDFB"),
    ("#F4EFE6", "#F4ECE4"),
    ("#EDE5DA", "#F2EBF5"),
    ("#E4DACE", "#EAE0D6"),
    ("#D8CBB8", "#DDD0D8"),
    ("#C7B6A2", "#C9B3BF"),
    ("#5C4F44", "#6A495F"),
    ("#6E5849", "#7A3B63"),
    ("#8C7D70", "#8F7484"),
    ("#E8C698", "#F1C978"),
    ("#C98E4B", "#DDA53E"),
    ("rgba(44,36,30,", "rgba(74,25,60,"),
    ("rgba(44, 36, 30,", "rgba(74, 25, 60,"),
]

for rel in TARGETS:
    p = os.path.join(BASE, rel)
    if not os.path.isfile(p):
        continue
    with open(p, encoding="utf-8") as f:
        txt = f.read()
    orig = txt
    for old, new in MAP:
        txt = txt.replace(old, new)
    if txt != orig:
        with open(p, "w", encoding="utf-8") as f:
            f.write(txt)
        print(f"Synced plum palette: {rel}")
