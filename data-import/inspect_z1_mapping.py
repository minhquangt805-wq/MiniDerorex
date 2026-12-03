r"""Show full structure of 1 thumbnail product and 1 HD album product from DecoreX_248_Anh_Da_Tang_Net.zip."""
import json
import zipfile

Z1 = r"C:\Users\Bach\Downloads\DecoreX_248_Anh_Da_Tang_Net.zip"
with zipfile.ZipFile(Z1, "r") as zf:
    data = json.loads(zf.read("decorex_image_mapping.json").decode("utf-8"))

p0 = data["products_with_images"][0]
p_hd = next(p for p in data["products_with_images"] if p["code"] == "DX-LND-003")
print("=== SAMPLE THUMB PRODUCT ===")
print(json.dumps(p0, ensure_ascii=False, indent=2))
print("\n=== SAMPLE HD ALBUM PRODUCT ===")
print(json.dumps(p_hd, ensure_ascii=False, indent=2)[:2500])
