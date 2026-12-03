import json
import os
import numpy as np
from PIL import Image

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len"
with open(os.path.join(BASE, "src", "data", "decorexProducts.json"), encoding="utf-8") as f:
    prods = json.load(f)

stats = {
    "total_real": 0,
    "voucher_bl": 0,
    "white_bottom_bar": 0,
    "right_sidebar_nd": 0,
    "top_banner_vhl": 0,
    "clean": 0,
}
examples = {
    "right_sidebar_nd": [],
    "top_banner_vhl": [],
    "white_bottom_bar": [],
    "voucher_only": [],
    "clean": [],
}

for p in prods:
    if not p.get("hasRealImage"):
        continue
    img_path = os.path.join(BASE, "public", p["image"].lstrip("/").replace("/", os.sep))
    if not os.path.exists(img_path):
        continue
    stats["total_real"] += 1
    arr = np.array(Image.open(img_path).convert("RGB"))
    h, w, _ = arr.shape

    # 1. White bottom text strip (Shopee search screenshot like bo-hoa-hong.jpg)
    bot = arr[int(h * 0.84):, :, :]
    bot_white = float(np.mean((bot[:, :, 0] > 235) & (bot[:, :, 1] > 235) & (bot[:, :, 2] > 235)))
    has_bot_bar = bot_white > 0.65

    # 2. Yellow Voucher Xtra badge in bottom-left
    y0 = int(h * 0.68) if has_bot_bar else int(h * 0.84)
    y1 = int(h * 0.84) if has_bot_bar else int(h * 0.99)
    bl = arr[y0:y1, 0:int(w * 0.24), :]
    yellow = float(np.mean((bl[:, :, 0] > 210) & (bl[:, :, 1] > 185) & (bl[:, :, 2] < 95)))
    has_voucher = yellow > 0.20

    # 3. Len Handmade ND right-side promo sidebar (-10% -10K -20K)
    right_top = arr[int(h * 0.04):int(h * 0.38), int(w * 0.66):int(w * 0.97), :]
    right_bright = float(np.mean((right_top[:, :, 0] > 215) & (right_top[:, :, 1] > 210) & (right_top[:, :, 2] > 205)))
    right_bot = arr[int(h * 0.42):int(h * 0.90), int(w * 0.67):int(w * 0.96), :]
    dark_ink = float(np.mean((right_bot[:, :, 0] < 145) & (right_bot[:, :, 1] < 115) & (right_bot[:, :, 2] < 110)))
    has_nd_sidebar = (right_bright > 0.68) and (dark_ink > 0.09)

    # 4. Vuon Hoa Len pink banner template (magenta pill near top & pink badges on right)
    top_pill = arr[int(h * 0.14):int(h * 0.22), int(w * 0.20):int(w * 0.80), :]
    pink_top = float(np.mean((top_pill[:, :, 0] > 140) & (top_pill[:, :, 1] < 85) & (top_pill[:, :, 2] > 55) & (top_pill[:, :, 2] < 150)))
    right_pink = arr[int(h * 0.28):int(h * 0.88), int(w * 0.73):int(w * 0.91), :]
    pink_right = float(np.mean((right_pink[:, :, 0] > 150) & (right_pink[:, :, 1] < 90) & (right_pink[:, :, 2] > 55)))
    has_vhl_frame = (pink_top > 0.22) or (pink_right > 0.15)

    if has_bot_bar:
        stats["white_bottom_bar"] += 1
        if len(examples["white_bottom_bar"]) < 5:
            examples["white_bottom_bar"].append(p["image"])
    if has_voucher:
        stats["voucher_bl"] += 1
    if has_nd_sidebar:
        stats["right_sidebar_nd"] += 1
        if len(examples["right_sidebar_nd"]) < 5:
            examples["right_sidebar_nd"].append(p["image"])
    if has_vhl_frame:
        stats["top_banner_vhl"] += 1
        if len(examples["top_banner_vhl"]) < 5:
            examples["top_banner_vhl"].append(p["image"])
    if not (has_bot_bar or has_voucher or has_nd_sidebar or has_vhl_frame):
        stats["clean"] += 1
        if len(examples["clean"]) < 5:
            examples["clean"].append(p["image"])
    elif has_voucher and not (has_bot_bar or has_nd_sidebar or has_vhl_frame):
        if len(examples["voucher_only"]) < 5:
            examples["voucher_only"].append(p["image"])

print(json.dumps({"stats": stats, "examples": examples}, indent=2))
