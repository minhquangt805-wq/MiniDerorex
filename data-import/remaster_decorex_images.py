"""
DecoreX Studio Image Remastering Pipeline
Stage 1: Backup raw Excel thumbnails, detect & strip Shopee frames/stickers cleanly
Stage 2: Batch GPU 4x Neural Super-Resolution via Real-ESRGAN x4plus (RTX 5050)
Stage 3: Studio square framing, gentle yarn-fiber micro-clarity & warm editorial finish (720x720 HD)
"""
import json
import os
import shutil
import subprocess
import sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from skimage.restoration import inpaint
from scipy.ndimage import binary_dilation

BASE = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len"
IMG_DIR = os.path.join(BASE, "public", "images", "decorex")
BACKUP_DIR = os.path.join(BASE, "data-import", "raw_decorex_originals")
SCRATCH = r"C:\Users\Bach\.gemini\antigravity\brain\4795b115-c749-4ba2-9cad-012d440ce3e6\scratch"
REALESRGAN_EXE = os.path.join(SCRATCH, "realesrgan", "realesrgan-ncnn-vulkan.exe")
STAGE1_DIR = os.path.join(SCRATCH, "decorex_stage1_clean")
STAGE2_DIR = os.path.join(SCRATCH, "decorex_stage2_upscaled")


def remove_voucher_sticker(arr: np.ndarray) -> tuple[np.ndarray, bool]:
    """Detect & biharmonically inpaint the yellow/red Shopee VOUCHER XTRA corner sticker."""
    h, w, _ = arr.shape
    y_start = int(h * 0.78)
    x_end = int(w * 0.27)
    roi = arr[y_start:h, 0:x_end, :]

    # Bright Shopee yellow sticker pixels
    yellow = (roi[:, :, 0] > 205) & (roi[:, :, 1] > 180) & (roi[:, :, 2] < 105)
    # Only trigger if there's a solid yellow cluster in bottom-left corner
    if np.sum(yellow) < max(28, int(roi.shape[0] * roi.shape[1] * 0.08)):
        return arr, False

    ys, xs = np.where(yellow)
    min_y = max(0, int(np.min(ys)) - 2)
    max_y = min(roi.shape[0], int(np.max(ys)) + 3)
    max_x = min(roi.shape[1], int(np.max(xs)) + 3)

    # Guard: make sure it's actually anchored near the bottom-left edge
    if np.min(xs) > int(w * 0.09) or (y_start + max_y) < int(h * 0.90):
        return arr, False

    # Build rectangular mask covering the yellow badge + inner red XTRA text
    mask = np.zeros((h, w), dtype=bool)
    mask[y_start + min_y : y_start + max_y, 0:max_x] = True
    mask = binary_dilation(mask, iterations=2)

    # Fast local crop for biharmonic inpainting (only bottom-left quarter for speed!)
    pad_y0 = max(0, y_start + min_y - 26)
    pad_x1 = min(w, max_x + 28)
    patch = arr[pad_y0:h, 0:pad_x1, :].astype(np.float64) / 255.0
    patch_mask = mask[pad_y0:h, 0:pad_x1]

    restored = inpaint.inpaint_biharmonic(patch, patch_mask, channel_axis=-1)
    out = arr.copy()
    out[pad_y0:h, 0:pad_x1, :] = np.clip(restored * 255.0, 0, 255).astype(np.uint8)
    return out, True


def detect_white_bottom_text_bar(arr: np.ndarray) -> int | None:
    """Detect Shopee search screenshot bottom white bar containing dark product title text."""
    h, w, _ = arr.shape
    # Check if bottom 14% is mostly pure white (>62%) AND contains dark text ink (>1.5% dark pixels)
    bot = arr[int(h * 0.85) :, :, :]
    white_ratio = np.mean((bot[:, :, 0] > 238) & (bot[:, :, 1] > 238) & (bot[:, :, 2] > 238))
    dark_text = np.mean((bot[:, :, 0] < 110) & (bot[:, :, 1] < 110) & (bot[:, :, 2] < 110))
    if white_ratio > 0.62 and 0.015 < dark_text < 0.28:
        # Walk upward from bottom to find where the white bar starts
        for y in range(int(h * 0.85), int(h * 0.72), -1):
            row = arr[y, int(w * 0.1) : int(w * 0.9), :]
            row_white = np.mean((row[:, 0] > 238) & (row[:, 1] > 238) & (row[:, 2] > 238))
            if row_white < 0.85:
                return y
        return int(h * 0.83)
    return None


def detect_nd_right_sidebar(arr: np.ndarray) -> bool:
    """Detect Len Handmade ND right-side voucher template (-10% -10K -20K)."""
    h, w, _ = arr.shape
    right_top = arr[int(h * 0.04) : int(h * 0.36), int(w * 0.67) : int(w * 0.97), :]
    right_bright = np.mean(
        (right_top[:, :, 0] > 212) & (right_top[:, :, 1] > 206) & (right_top[:, :, 2] > 200)
    )
    right_bot = arr[int(h * 0.42) : int(h * 0.90), int(w * 0.67) : int(w * 0.96), :]
    dark_ink = np.mean(
        (right_bot[:, :, 0] < 145) & (right_bot[:, :, 1] < 115) & (right_bot[:, :, 2] < 110)
    )
    # Also check vertical rounded-card divider strip around x=62..66%
    mid_col = arr[int(h * 0.15) : int(h * 0.85), int(w * 0.63) : int(w * 0.66), :]
    seam_bright = np.mean((mid_col[:, :, 0] > 205) & (mid_col[:, :, 1] > 200))
    return (right_bright > 0.68) and (dark_ink > 0.09) and (seam_bright > 0.55)


def detect_vhl_pink_template(arr: np.ndarray) -> bool:
    """Detect Vuon Hoa Len top pink pill banner + 3 right pink badge boxes."""
    h, w, _ = arr.shape
    top_pill = arr[int(h * 0.13) : int(h * 0.22), int(w * 0.18) : int(w * 0.82), :]
    pink_top = np.mean(
        (top_pill[:, :, 0] > 140)
        & (top_pill[:, :, 1] < 85)
        & (top_pill[:, :, 2] > 50)
        & (top_pill[:, :, 2] < 150)
    )
    right_pink = arr[int(h * 0.27) : int(h * 0.89), int(w * 0.72) : int(w * 0.92), :]
    pink_right = np.mean(
        (right_pink[:, :, 0] > 150) & (right_pink[:, :, 1] < 90) & (right_pink[:, :, 2] > 50)
    )
    return (pink_top > 0.22) or (pink_right > 0.16)


def extend_portrait_to_square(pil_img: Image.Image) -> Image.Image:
    """
    Seamlessly extend a portrait crop into a 1:1 square studio frame using
    soft edge-matched studio wall backdrop + smooth alpha feathering (no harsh bars!).
    """
    w, h = pil_img.size
    if abs(w - h) <= 4:
        return pil_img.resize((max(w, h), max(w, h)), Image.Resampling.LANCZOS)

    side = max(w, h)
    # Build smooth studio backdrop by blurring the stretched image strongly & gently warming/brightening
    bg = pil_img.resize((side, side), Image.Resampling.BICUBIC)
    bg = bg.filter(ImageFilter.GaussianBlur(radius=max(12, side // 14)))
    bg = ImageEnhance.Brightness(bg).enhance(1.04)
    bg = ImageEnhance.Color(bg).enhance(0.75)

    # Create horizontal/vertical feathered alpha mask so subject blends invisibly into studio backdrop
    mask = Image.new("L", (w, h), 255)
    mask_arr = np.full((h, w), 255.0, dtype=np.float32)
    feather = max(6, int(min(w, h) * 0.06))
    if w < h:
        for i in range(feather):
            alpha = 255.0 * (i / feather)
            mask_arr[:, i] = np.minimum(mask_arr[:, i], alpha)
            mask_arr[:, w - 1 - i] = np.minimum(mask_arr[:, w - 1 - i], alpha)
    else:
        for i in range(feather):
            alpha = 255.0 * (i / feather)
            mask_arr[i, :] = np.minimum(mask_arr[i, :], alpha)
            mask_arr[h - 1 - i, :] = np.minimum(mask_arr[h - 1 - i, :], alpha)

    mask = Image.fromarray(np.clip(mask_arr, 0, 255).astype(np.uint8), mode="L")
    out = bg.copy()
    offset_x = (side - w) // 2
    offset_y = (side - h) // 2
    out.paste(pil_img, (offset_x, offset_y), mask)
    return out


def clean_single_image(src_path: str, dst_path: str) -> dict:
    img = Image.open(src_path).convert("RGB")
    arr = np.array(img)
    h, w, _ = arr.shape
    actions = []

    # Case 1: Shopee white bottom text bar (e.g. bo-hoa-hong.jpg)
    cut_y = detect_white_bottom_text_bar(arr)
    if cut_y is not None:
        # Also trim any left white edge column
        left_cut = 0
        for x in range(0, int(w * 0.14)):
            col = arr[int(h * 0.1) : cut_y, x, :]
            if np.mean((col[:, 0] > 225) & (col[:, 1] > 225) & (col[:, 2] > 225)) > 0.78:
                left_cut = x + 2
            else:
                break
        left_cut = min(left_cut, int(w * 0.14))
        arr = arr[0:cut_y, left_cut:w, :]
        actions.append("trim_bottom_bar")
        arr, removed_v = remove_voucher_sticker(arr)
        if removed_v:
            actions.append("inpaint_voucher")
        pil_clean = extend_portrait_to_square(Image.fromarray(arr))

    # Case 2: Len Handmade ND right-side voucher panel (-10% -10K -20K)
    elif detect_nd_right_sidebar(arr):
        # First inpaint yellow voucher sticker at bottom-left
        arr, removed_v = remove_voucher_sticker(arr)
        if removed_v:
            actions.append("inpaint_voucher")
        # Crop strictly inside the clean left rounded photo card (x: 4.5%..61.8%, y: 3.5%..91.5%)
        x0, x1 = int(w * 0.045), int(w * 0.618)
        y0, y1 = int(h * 0.035), int(h * 0.915)
        cropped = Image.fromarray(arr[y0:y1, x0:x1, :])
        actions.append("crop_nd_sidebar")
        pil_clean = extend_portrait_to_square(cropped)

    # Case 3: Vuon Hoa Len top pink banner + 3 right pink badges
    elif detect_vhl_pink_template(arr):
        arr, removed_v = remove_voucher_sticker(arr)
        if removed_v:
            actions.append("inpaint_voucher")
        # Gently straighten the ~5.5-degree stamp tilt and crop cleanly inside the scalloped frame
        pil_tmp = Image.fromarray(arr)
        pil_rot = pil_tmp.rotate(5.5, resample=Image.Resampling.BICUBIC, expand=False)
        rw, rh = pil_rot.size
        x0, x1 = int(rw * 0.165), int(rw * 0.565)
        y0, y1 = int(rh * 0.315), int(rh * 0.895)
        cropped = pil_rot.crop((x0, y0, x1, y1))
        actions.append("crop_vhl_frame")
        pil_clean = extend_portrait_to_square(cropped)

    # Case 4: Standard full-frame product photo (with or without yellow Voucher Xtra sticker)
    else:
        arr, removed_v = remove_voucher_sticker(arr)
        if removed_v:
            actions.append("inpaint_voucher")
        # Trim tiny top Shopee divider gray line if present
        top_cut = 0
        for row_y in range(2, 11):
            row_mean = np.mean(arr[row_y, int(w * 0.1) : int(w * 0.9), :])
            above_mean = np.mean(arr[0:row_y, int(w * 0.1) : int(w * 0.9), :])
            below_mean = np.mean(arr[row_y + 1 : row_y + 4, int(w * 0.1) : int(w * 0.9), :])
            if above_mean > 235 and below_mean > 235 and row_mean < 228:
                top_cut = row_y + 2
                actions.append("trim_top_line")
                break
        pil_clean = Image.fromarray(arr[top_cut:, :, :])
        if pil_clean.width != pil_clean.height:
            pil_clean = extend_portrait_to_square(pil_clean)

    pil_clean.save(dst_path, format="PNG")
    return {"file": os.path.basename(src_path), "actions": actions}


def postprocess_hd(src_png: str, dst_jpg: str):
    """Finalize Real-ESRGAN 4x PNG into crisp 720x720 studio JPEG with gentle clarity."""
    img = Image.open(src_png).convert("RGB")
    img = img.resize((720, 720), Image.Resampling.LANCZOS)
    # Gentle studio finish: light contrast, slight warmth/vibrancy, clean yarn-edge sharpening
    img = ImageEnhance.Contrast(img).enhance(1.05)
    img = ImageEnhance.Color(img).enhance(1.05)
    img = img.filter(ImageFilter.UnsharpMask(radius=1.1, percent=36, threshold=3))
    img.save(dst_jpg, format="JPEG", quality=92, subsampling=0, optimize=True)


def main():
    test_only = "--test" in sys.argv
    os.makedirs(BACKUP_DIR, exist_ok=True)
    if os.path.exists(STAGE1_DIR):
        shutil.rmtree(STAGE1_DIR)
    if os.path.exists(STAGE2_DIR):
        shutil.rmtree(STAGE2_DIR)
    os.makedirs(STAGE1_DIR, exist_ok=True)
    os.makedirs(STAGE2_DIR, exist_ok=True)

    # Backup originals once (never overwrite existing backup!)
    all_files = sorted(f for f in os.listdir(IMG_DIR) if f.lower().endswith(".jpg"))
    for f in all_files:
        bk = os.path.join(BACKUP_DIR, f)
        if not os.path.exists(bk):
            shutil.copy2(os.path.join(IMG_DIR, f), bk)

    if test_only:
        targets = [
            "bo-hoa-len-moc-tay-mini.jpg",
            "bo-huong-duong-len-phoi-hoa-nhi.jpg",
            "bo-hoa-len-dan-tay.jpg",
            "bo-hoa-hong.jpg",
            "bo-qua-len-giang-sinh.jpg",
        ]
    else:
        targets = all_files

    print(f"Stage 1: Cleaning {len(targets)} product images from raw backup...")
    summary = {}
    for idx, fname in enumerate(targets, 1):
        src = os.path.join(BACKUP_DIR, fname)
        dst = os.path.join(STAGE1_DIR, os.path.splitext(fname)[0] + ".png")
        res = clean_single_image(src, dst)
        for act in res["actions"] or ["clean_as_is"]:
            summary[act] = summary.get(act, 0) + 1
        if idx % 40 == 0 or idx == len(targets):
            print(f"  Cleaned {idx}/{len(targets)}...")
    print("Stage 1 summary:", json.dumps(summary))

    print("Stage 2: Running Real-ESRGAN x4plus on GPU #1 (RTX 5050)...")
    cmd = [
        REALESRGAN_EXE,
        "-i",
        STAGE1_DIR,
        "-o",
        STAGE2_DIR,
        "-n",
        "realesrgan-x4plus",
        "-s",
        "4",
        "-g",
        "1",
        "-j",
        "2:4:2",
        "-f",
        "png",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        print("Real-ESRGAN stderr:", proc.stderr)
        sys.exit(proc.returncode)
    print("Stage 2 Real-ESRGAN complete!")

    out_dir = os.path.join(SCRATCH, "decorex_test_out") if test_only else IMG_DIR
    os.makedirs(out_dir, exist_ok=True)
    print(f"Stage 3: Studio HD post-processing to {out_dir}...")
    for fname in targets:
        stem = os.path.splitext(fname)[0]
        src_png = os.path.join(STAGE2_DIR, stem + ".png")
        dst_jpg = os.path.join(out_dir, fname)
        if os.path.exists(src_png):
            postprocess_hd(src_png, dst_jpg)
    print("ALL DONE!")


if __name__ == "__main__":
    main()
