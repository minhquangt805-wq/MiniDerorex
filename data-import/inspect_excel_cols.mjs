import fs from "fs";
import path from "path";

const dir = "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len/data-import/unpacked/xl/worksheets";
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".xml")).sort()) {
  const xml = fs.readFileSync(path.join(dir, f), "utf8");
  console.log("=== " + f + " ===");
  const rows = [...xml.matchAll(/<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)].slice(0, 3);
  for (const r of rows) {
    const cells = [...r[2].matchAll(/<c r="([A-Z]+)\d+"[^>]*>([\s\S]*?)<\/c>/g)].map((c) => {
      const text = c[2].replace(/<[^>]+>/g, "").trim();
      return `${c[1]}: ${text.slice(0, 70)}`;
    });
    console.log(`Row ${r[1]}:`, cells.join(" | "));
  }
}
