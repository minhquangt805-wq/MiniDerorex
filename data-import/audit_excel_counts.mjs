import fs from "fs";
import path from "path";

const XL_BASE = "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len/data-import/unpacked/xl";
const decodeXml = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

function parseSheet(sheetFile) {
  const xml = fs.readFileSync(path.join(XL_BASE, "worksheets", sheetFile), "utf8");
  return [...xml.matchAll(/<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)].map((m) => {
    const r = Number(m[1]);
    const cells = {};
    for (const c of m[2].matchAll(/<c r="([A-Z]+)\d+"([^>]*)>([\s\S]*?)<\/c>/g)) {
      const col = c[1];
      const inner = c[3];
      const tMatch = c[2].match(/t="([^"]+)"/);
      let val = "";
      if (tMatch && tMatch[1] === "inlineStr") {
        val = decodeXml([...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(""));
      } else {
        const vm = inner.match(/<v>([\s\S]*?)<\/v>/);
        val = vm ? decodeXml(vm[1]) : "";
      }
      cells[col] = val.trim();
    }
    return { r, cells };
  });
}

const s2 = parseSheet("sheet2.xml").slice(1);
const s4 = parseSheet("sheet4.xml").slice(1);

const varsById = {};
for (const row of s4) {
  const id = row.cells.E;
  if (!id) continue;
  if (!varsById[id]) varsById[id] = [];
  varsById[id].push({
    modelId: row.cells.H,
    name: row.cells.J,
    price: Number(row.cells.M || row.cells.K || 0),
  });
}

console.log("Excel Sheet2 rows:", s2.length);
console.log("Excel Sheet4 rows:", s4.length);

const reviewRows = s2.filter((r) => r.cells.I === "review");
for (const r of reviewRows) {
  const id = r.cells.F;
  console.log("Skipped review row:", {
    excelRow: r.r,
    supplier: r.cells.B,
    code: r.cells.E,
    id,
    name: r.cells.H,
    rawTitle: r.cells.G,
    cat: r.cells.I,
    variantsInSheet4: (varsById[id] || []).length,
  });
}

let dedupDropped = 0;
let noVariantProducts = 0;
const dupExamples = [];
for (const r of s2) {
  if (r.cells.I === "review") continue;
  const id = r.cells.F;
  const raw = varsById[id] || [];
  if (raw.length === 0) {
    noVariantProducts++;
    continue;
  }
  const seen = new Set();
  for (const v of raw) {
    const k = (v.name || "").toLowerCase();
    if (seen.has(k)) {
      dedupDropped++;
      if (dupExamples.length < 10) dupExamples.push({ code: r.cells.E, name: r.cells.H, varName: v.name, modelId: v.modelId, price: v.price });
    }
    seen.add(k);
  }
}

console.log("Products with 0 variants in sheet4:", noVariantProducts);
console.log("Variants dropped by case-insensitive name dedup:", dedupDropped);
console.log("Dup examples:", dupExamples);
