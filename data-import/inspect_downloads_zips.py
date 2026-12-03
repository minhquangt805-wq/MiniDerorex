r"""Inspect README, resolutions, and coverage of both new DecoreX ZIPs in Downloads."""
import json
import os
import zipfile
from io import BytesIO
from PIL import Image

Z1 = r"C:\Users\Bach\Downloads\DecoreX_248_Anh_Da_Tang_Net.zip"
Z2 = r"C:\Users\Bach\Downloads\DecoreX_LenHandmadeND_anh_doi_chieu_24-11-2026 (1).zip"
DB = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len\src\data\decorexProducts.json"
SCRATCH = r"C:\Users\Bach\.gemini\antigravity\brain\4795b115-c749-4ba2-9cad-012d440ce3e6\scratch\zip_preview"
os.makedirs(SCRATCH, exist_ok=True)

with open(DB, encoding="utf-8") as f:
    db = json.load(f)

print("=== Z1 README ===")
with zipfile.ZipFile(Z1, "r") as zf:
    print(zf.read("README.txt").decode("utf-8", errors="replace"))
    names = [n for n in zf.namelist() if not n.endswith("/")]
    prefixes = {}
    for n in names:
        top = n.split("/")[0]
        prefixes[top] = prefixes.get(top, 0) + 1
    print("Top prefixes:", prefixes)
    # Check sample thumbnail enhanced dimensions
    thumbs = [n for n in names if "thumbnails_excel_raw" in n]
    print(f"Enhanced thumbnails count: {len(thumbs)}")
    for t in thumbs[:6]:
        with Image.open(BytesIO(zf.read(t))) as im:
            print(f"  {t}: {im.size} ({zf.getinfo(t).file_size}B)")
    # Save 3 thumbnails from detail/ & card/ to scratch for visual inspection
    detail_thumbs = [n for n in thumbs if n.startswith("detail/")]
    for idx, t in enumerate(detail_thumbs[:3]):
        outp = os.path.join(SCRATCH, f"z1_detail_{idx+1}.webp")
        with open(outp, "wb") as wf:
            wf.write(zf.read(t))
        print("Saved preview:", outp, "from", t)

print("\n=== Z2 README & COVERAGE ===")
with zipfile.ZipFile(Z2, "r") as zf:
    if "README.txt" in zf.namelist():
        print(zf.read("README.txt").decode("utf-8", errors="replace"))
    imgs = [n for n in zf.namelist() if n.endswith(".jpg")]
    z2_ids = {os.path.splitext(os.path.basename(n))[0]: n for n in imgs}
    print(f"Z2 total .jpg: {len(z2_ids)}")
    missing_covered = []
    upgrade_candidates = []
    for p in db:
        pid = p["id"]
        code = p["code"]
        import re
        m = re.search(r"(\d{8,})", pid) or re.search(r"(\d{8,})", code)
        iid = m.group(1) if m else ""
        if iid in z2_ids:
            if p.get("imageQuality") == "missing" or not p.get("image"):
                missing_covered.append((p["code"], p["slug"], p["name"], iid))
            elif (p.get("imageWidth") or 0) < 238:
                upgrade_candidates.append((p["code"], p["slug"], p.get("imageWidth"), iid))
    print(f"Z2 covers previously MISSING products: {len(missing_covered)}")
    for x in missing_covered[:15]:
        print("  MISSING->FOUND:", x)
    print(f"Z2 upgrades <238px thumbnails: {len(upgrade_candidates)}")
