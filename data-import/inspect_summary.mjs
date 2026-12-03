import fs from "fs";
import path from "path";

const base = "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len/data-import/unpacked/xl";
const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

function parseSheet(sheetFile) {
  const xml = fs.readFileSync(path.join(base, "worksheets", sheetFile), "utf8");
  return [...xml.matchAll(/<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)].map((m) => {
    const r = Number(m[1]);
    const cells = {};
    for (const c of m[2].matchAll(/<c r="([A-Z]+)\d+"([^>]*)>([\s\S]*?)<\/c>/g)) {
      const col = c[1];
      const attrs = c[2];
      const inner = c[3];
      const tMatch = attrs.match(/t="([^"]+)"/);
      const type = tMatch ? tMatch[1] : "";
      let val = "";
      if (type === "inlineStr") {
        val = decode([...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(""));
      } else {
        const vm = inner.match(/<v>([\s\S]*?)<\/v>/);
        val = vm ? decode(vm[1]) : "";
      }
      cells[col] = val;
    }
    return { r, cells };
  });
}

const s2 = parseSheet("sheet2.xml");
const s4 = parseSheet("sheet4.xml");

console.log("=== SHEET 2 HEADERS ===");
console.log(s2[0].cells);
console.log("\n=== SHEET 4 HEADERS ===");
console.log(s4[0].cells);

const catCounts = {};
const supplierCounts = {};
const imgStatusCounts = {};
for (const row of s2.slice(1)) {
  const cat = row.cells.I || "(empty)";
  const sup = row.cells.B || "(empty)";
  const st = row.cells.L || "(empty)";
  catCounts[cat] = (catCounts[cat] || 0) + 1;
  supplierCounts[sup] = (supplierCounts[sup] || 0) + 1;
  imgStatusCounts[st] = (imgStatusCounts[st] || 0) + 1;
}
console.log("\n=== CATEGORIES ===", catCounts);
console.log("=== SUPPLIERS ===", supplierCounts);
console.log("=== IMAGE STATUS ===", imgStatusCounts);

// Inspect sample product from each category
const seenCats = new Set();
console.log("\n=== SAMPLE PER CATEGORY ===");
for (const row of s2.slice(1)) {
  const cat = row.cells.I || "(empty)";
  if (!seenCats.has(cat)) {
    seenCats.add(cat);
    console.log(cat, "->", row.cells.E, "|", row.cells.H, "|", row.cells.R, "|", row.cells.L);
  }
}
