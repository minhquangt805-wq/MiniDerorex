import fs from "fs";
import path from "path";

const base = "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len/data-import/unpacked/xl";
console.log("Worksheets:", fs.readdirSync(path.join(base, "worksheets")));
console.log("Media count:", fs.readdirSync(path.join(base, "media")).length);

const wb = fs.readFileSync(path.join(base, "workbook.xml"), "utf8");
console.log("Workbook sheets:", [...wb.matchAll(/<sheet [^>]+>/g)].map((m) => m[0]));

const hasShared = fs.existsSync(path.join(base, "sharedStrings.xml"));
let shared = [];
if (hasShared) {
  const ss = fs.readFileSync(path.join(base, "sharedStrings.xml"), "utf8");
  shared = [...ss.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")
  );
}

const decode = (s) =>
  s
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
      if (type === "s") {
        const vm = inner.match(/<v>(\d+)<\/v>/);
        val = vm ? decode(shared[Number(vm[1])] || "") : "";
      } else if (type === "inlineStr") {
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

for (const wf of fs.readdirSync(path.join(base, "worksheets")).filter((f) => f.endsWith(".xml"))) {
  const rows = parseSheet(wf);
  console.log(`\n=== ${wf} (total rows: ${rows.length}) ===`);
  rows.slice(0, 10).forEach((x) => console.log(x.r, JSON.stringify(x.cells)));
  if (rows.length > 20) {
    console.log("--- middle sample ---");
    rows.slice(120, 125).forEach((x) => console.log(x.r, JSON.stringify(x.cells)));
    console.log("--- tail sample ---");
    rows.slice(-5).forEach((x) => console.log(x.r, JSON.stringify(x.cells)));
  }
}

// Inspect drawing1.xml and drawing1.xml.rels to see how images map to rows
const drawingRels = fs.readFileSync(path.join(base, "drawings/_rels/drawing1.xml.rels"), "utf8");
const relMap = {};
for (const m of drawingRels.matchAll(/Id="(rId\d+)"[^>]+Target="([^"]+)"/g)) {
  relMap[m[1]] = m[2];
}
const drawingXml = fs.readFileSync(path.join(base, "drawings/drawing1.xml"), "utf8");
const anchors = [
  ...drawingXml.matchAll(/<xdr:(?:twoCellAnchor|oneCellAnchor)[\s\S]*?<xdr:from>[\s\S]*?<xdr:col>(\d+)<\/xdr:col>[\s\S]*?<xdr:row>(\d+)<\/xdr:row>[\s\S]*?r:embed="(rId\d+)"[\s\S]*?<\/xdr:(?:twoCellAnchor|oneCellAnchor)>/g),
].map((m) => ({
  col: Number(m[1]),
  excelRow: Number(m[2]) + 1,
  rId: m[3],
  target: relMap[m[3]],
}));
console.log("\nDrawing anchors parsed:", anchors.length);
console.log("First 10 anchors:", anchors.slice(0, 10));
console.log("Last 5 anchors:", anchors.slice(-5));
