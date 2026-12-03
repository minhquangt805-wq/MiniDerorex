import os
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from skimage import color, exposure, restoration

RAW_DIR = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len\data-import\raw_decorex_originals"
STAGE2_DIR = r"C:\Users\Bach\.gemini\antigravity\brain\4795b115-c749-4ba2-9cad-012d440ce3e6\scratch\decorex_stage2_upscaled"
OUT_DIR = r"C:\Users\Bach\.gemini\antigravity\brain\4795b115-c749-4ba2-9cad-012d440ce3e6\scratch\yarn_compare"
os.makedirs(OUT_DIR, exist_ok=True)


def gaussian_psf(size=5, sigma=0.85):
    ax = np.arange(-(size // 2), size // 2 + 1)
    xx, yy = np.meshgrid(ax, ax)
    k = np.exp(-(xx**2 + yy**2) / (2 * sigma**2))
    return k / k.sum()


def method_a_optical_yarn(raw_path: str) -> Image.Image:
    """100% Optical non-AI restoration: mild Richardson-Lucy deconvolution + LAB micro-contrast + multi-scale clarity."""
    img = Image.open(raw_path).convert("RGB")
    # Mild optical deconvolution at native resolution to undo tiny-thumbnail downscale blur (ZERO AI hallucination!)
    arr = np.asarray(img, dtype=np.float64) / 255.0
    psf = gaussian_psf(5, 0.72)
    deconv = np.stack(
        [restoration.richardson_lucy(arr[:, :, c], psf, num_iter=5, clip=True) for c in range(3)],
        axis=-1,
    )
    # Blend 65% deconvolved + 35% raw to avoid any ringing while lifting real knit stitches
    blended = np.clip(0.65 * deconv + 0.35 * arr, 0, 1)

    # Subtle LAB local contrast (CLAHE) to bring out real crochet yarn stitch shadows
    lab = color.rgb2lab(blended)
    L = np.clip(lab[:, :, 0] / 100.0, 0, 1)
    L_clahe = exposure.equalize_adapthist(L, kernel_size=28, clip_limit=0.012)
    lab[:, :, 0] = np.clip((0.55 * L + 0.45 * L_clahe) * 100.0, 0, 100)
    rgb_enhanced = np.clip(color.lab2rgb(lab), 0, 1)

    pil = Image.fromarray((rgb_enhanced * 255).astype(np.uint8))
    # Stepped Lanczos3 upscale (2x -> refine -> 720) preserves crisp real yarn fibers
    pil2 = pil.resize((pil.width * 2, pil.height * 2), Image.Resampling.LANCZOS)
    pil2 = pil2.filter(ImageFilter.UnsharpMask(radius=1.0, percent=75, threshold=2))
    pil3 = pil2.resize((720, 720), Image.Resampling.LANCZOS)
    pil3 = pil3.filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=3))
    pil3 = ImageEnhance.Contrast(pil3).enhance(1.04)
    return pil3


def method_b_hybrid_freq(raw_path: str, esr_path: str) -> Image.Image:
    """Hybrid Frequency-Separation: clean anti-aliased contours + REAL optical knit texture & ZERO plastic clay."""
    opt = method_a_optical_yarn(raw_path)
    esr = Image.open(esr_path).convert("RGB").resize((720, 720), Image.Resampling.LANCZOS)

    opt_arr = np.asarray(opt, dtype=np.float32)
    esr_arr = np.asarray(esr, dtype=np.float32)

    # Extract REAL high-frequency yarn detail from optical restoration (radius 2.2)
    opt_low = np.asarray(opt.filter(ImageFilter.GaussianBlur(radius=2.2)), dtype=np.float32)
    real_hf = opt_arr - opt_low

    # Base = 62% optical (real photo fidelity, real text!) + 38% ESRGAN (clean edge de-blockiness)
    base = 0.62 * opt_arr + 0.38 * esr_arr
    # Re-inject real yarn high-frequency detail so knit stitches NEVER look smooth/plastic!
    out = np.clip(base + 0.68 * real_hf, 0, 255).astype(np.uint8)
    pil = Image.fromarray(out)
    pil = ImageEnhance.Contrast(pil).enhance(1.03)
    return pil


samples = [
    "bo-hoa-len-phoi-mau.jpg",
    "bo-hoa-len-moc-tay-mini.jpg",
    "bo-tulip-len-phoi-hai-canh-hoa-nam-canh.jpg",
]

for fname in samples:
    raw_p = os.path.join(RAW_DIR, fname)
    stem = os.path.splitext(fname)[0]
    esr_p = os.path.join(STAGE2_DIR, stem + ".png")

    a = method_a_optical_yarn(raw_p)
    a.save(os.path.join(OUT_DIR, f"A_optical_{fname}"), quality=93, subsampling=0)

    if os.path.exists(esr_p):
        b = method_b_hybrid_freq(raw_p, esr_p)
        b.save(os.path.join(OUT_DIR, f"B_hybrid_{fname}"), quality=93, subsampling=0)

print("Done comparing A vs B!")
