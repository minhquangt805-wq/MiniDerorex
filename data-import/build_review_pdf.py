"""
Merge all 6 Chromium full-page Desktop screenshots into ONE lightweight, high-legibility PDF
for easy upload and full UI review in ChatGPT.
"""
import os
import shutil
from PIL import Image, ImageDraw, ImageFont

SHOT_DIR = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len\data-import\screenshots_desktop"
PROJECT_PDF = r"C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len\DecoreX_GiaoDien_Desktop_FullPage.pdf"
DOWNLOADS_PDF = r"C:\Users\Bach\Downloads\DecoreX_GiaoDien_Desktop_FullPage.pdf"

PAGES = [
    ("01-trang-chu.png", "01 / 06  |  DecoreX — Trang chu (/)  |  Desktop 1440px"),
    ("02-cua-hang.png", "02 / 06  |  DecoreX — Cua hang 240 san pham (/san-pham)  |  Desktop 1440px"),
    ("03-chi-tiet-san-pham.png", "03 / 06  |  DecoreX — Chi tiet san pham & Album 8 anh HD (/san-pham/bo-hong-len-tai-tho-bunny)"),
    ("04-xuong-mix-hoa.png", "04 / 06  |  DecoreX — Xuong Tu Mix Bo Hoa That (/dat-theo-yeu-cau)  |  Desktop 1440px"),
    ("05-gio-hang.png", "05 / 06  |  DecoreX — Gio hang (/gio-hang)  |  Desktop 1440px"),
    ("06-thanh-toan.png", "06 / 06  |  DecoreX — Thanh toan COD / VietQR / MoMo (/thanh-toan)  |  Desktop 1440px"),
]

TARGET_W = 1280  # Crisp readable desktop width while keeping total PDF lightweight (~2-4 MB)


def load_font(size: int):
    for p in [
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    font = load_font(20)
    pdf_pages = []
    for fname, label in PAGES:
        src = os.path.join(SHOT_DIR, fname)
        if not os.path.exists(src):
            raise FileNotFoundError(f"Missing screenshot: {src}")
        with Image.open(src) as im:
            rgb = im.convert("RGB")
            w, h = rgb.size
            new_h = int(round(h * (TARGET_W / w)))
            resized = rgb.resize((TARGET_W, new_h), Image.Resampling.LANCZOS)

        banner_h = 46
        canvas = Image.new("RGB", (TARGET_W, new_h + banner_h), (44, 36, 30))
        draw = ImageDraw.Draw(canvas)
        draw.text((22, 11), label, fill=(250, 247, 242), font=font)
        canvas.paste(resized, (0, banner_h))
        pdf_pages.append(canvas)
        print(f"Prepared page: {fname} -> {canvas.size[0]}x{canvas.size[1]}")

    pdf_pages[0].save(
        PROJECT_PDF,
        "PDF",
        resolution=110.0,
        save_all=True,
        append_images=pdf_pages[1:],
        quality=82,
        optimize=True,
    )
    shutil.copy2(PROJECT_PDF, DOWNLOADS_PDF)
    sz_mb = os.path.getsize(PROJECT_PDF) / (1024 * 1024)
    print(f"PDF CREATED SUCCESSFULLY: {PROJECT_PDF} ({sz_mb:.2f} MB)")
    print(f"COPIED TO DOWNLOADS: {DOWNLOADS_PDF}")


if __name__ == "__main__":
    main()
