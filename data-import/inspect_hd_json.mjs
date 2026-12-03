import fs from "fs";

const hd = JSON.parse(
  fs.readFileSync(
    "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len/data-import/DecoreX_240_nguon_anh_HD.json",
    "utf8"
  )
);
const db = JSON.parse(
  fs.readFileSync(
    "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len/src/data/decorexProducts.json",
    "utf8"
  )
);

const withLinks = hd.products.filter((p) => (p.image_candidates || []).length > 0);
console.log("Total products in HD JSON:", hd.products.length);
console.log("Products with image_candidates:", withLinks.length);
for (const p of withLinks) {
  const match = db.find((d) => d.id.endsWith(p.item_id) || d.code.includes(p.item_id));
  console.log(`\n[${p.shop}] item=${p.item_id} -> db=${match ? match.slug + " (" + match.code + ")" : "NOT_FOUND"}`);
  console.log("  Name:", p.name);
  console.log("  Candidates:", JSON.stringify(p.image_candidates, null, 2));
}
