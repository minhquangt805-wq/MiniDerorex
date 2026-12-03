/**
 * Full-Page Desktop Chromium Screenshot Capturer via Chrome DevTools Protocol (CDP)
 * Captures 6 real full-page desktop screenshots (1440px wide) of DecoreX at http://localhost:3000
 */
import fs from "fs";
import path from "path";
import { spawn } from "child_process";

const CHROME_CANDIDATES = [
  "C:/Users/Bach/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
];
const CHROME_BIN = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!CHROME_BIN) {
  throw new Error("No Chromium/Chrome executable found!");
}

const PORT = 9233;
const OUT_DIR = "C:/Users/Bach/.gemini/antigravity/scratch/thiet-ke-web-hoa-len/data-import/screenshots_desktop";
const PROFILE_DIR = "C:/Users/Bach/.gemini/antigravity/brain/4795b115-c749-4ba2-9cad-012d440ce3e6/scratch/cdp-profile";
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PROFILE_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForDevTools(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === "page");
        if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await sleep(300);
  }
  throw new Error("Timed out waiting for Chromium CDP");
}

function createCdpClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener("open", () => {
      const send = (method, params = {}) =>
        new Promise((res, rej) => {
          const id = nextId++;
          pending.set(id, { res, rej });
          ws.send(JSON.stringify({ id, method, params }));
        });
      resolve({ send, close: () => ws.close() });
    });

    ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });

    ws.addEventListener("error", reject);
  });
}

async function capturePage(cdp, url, outName, beforeEval = null) {
  console.log(`Capturing ${outName} -> ${url}`);
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await cdp.send("Page.navigate", { url });
  await sleep(1800);

  if (beforeEval) {
    await cdp.send("Runtime.evaluate", {
      expression: beforeEval,
      awaitPromise: true,
    });
    await cdp.send("Page.reload", { ignoreCache: false });
    await sleep(1800);
  }

  // Trigger all lazy-loaded images by scrolling down step-by-step, then return to y=0
  await cdp.send("Runtime.evaluate", {
    expression: `(async () => {
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      const h = document.documentElement.scrollHeight;
      for (let y = 0; y <= h; y += 700) {
        window.scrollTo(0, y);
        await sleep(140);
      }
      window.scrollTo(0, 0);
      await document.fonts.ready;
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(imgs.map(im => im.complete ? Promise.resolve() : new Promise(r => { im.onload = r; im.onerror = r; setTimeout(r, 2500); })));
      await sleep(450);
      return { height: document.documentElement.scrollHeight, imgs: imgs.length };
    })()`,
    awaitPromise: true,
  });

  const metrics = await cdp.send("Page.getLayoutMetrics");
  const fullHeight = Math.ceil(metrics.cssContentSize?.height || metrics.contentSize?.height || 1800);
  const fullWidth = 1440;

  // Resize viewport to full document height so sticky elements don't float awkwardly mid-page
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: fullWidth,
    height: fullHeight,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await sleep(300);

  const shot = await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: true,
  });

  const outPath = path.join(OUT_DIR, outName);
  fs.writeFileSync(outPath, Buffer.from(shot.data, "base64"));
  console.log(`  Saved ${outName} (${fullWidth}x${fullHeight}px, ${Math.round(Buffer.from(shot.data, "base64").length / 1024)} KB)`);
}

async function main() {
  console.log("Launching headless Chromium:", CHROME_BIN);
  const proc = spawn(
    CHROME_BIN,
    [
      "--headless=new",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${PROFILE_DIR}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-gpu",
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  try {
    const wsUrl = await waitForDevTools(PORT);
    const cdp = await createCdpClient(wsUrl);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    await capturePage(cdp, "http://localhost:3000/", "01-trang-chu.png");
    await capturePage(cdp, "http://localhost:3000/san-pham", "02-cua-hang.png");
    await capturePage(cdp, "http://localhost:3000/san-pham/bo-hong-len-tai-tho-bunny", "03-chi-tiet-san-pham.png");
    await capturePage(cdp, "http://localhost:3000/dat-theo-yeu-cau", "04-xuong-mix-hoa.png");

    // Seed 2 real confirmed DecoreX items into localStorage so Cart & Checkout screenshots show full populated UI
    const seedCartJs = `(() => {
      const items = [
        {
          key: "lnd-40171323228__Màu đỏ__std__note",
          productId: "lnd-40171323228",
          name: "Bó hồng len tai thỏ Bunny",
          slug: "bo-hong-len-tai-tho-bunny",
          image: "/images/decorex/detail/bo-hong-len-tai-tho-bunny-01.webp",
          basePrice: 240000,
          extraPrice: 20000,
          packagingLabel: "Thêm đèn LED đom đóm ấm áp",
          colorId: "v-149296864525",
          colorName: "Màu đỏ",
          colorHex: "#B87D5B",
          cardMessage: "Chúc mừng sinh nhật thật rực rỡ nhé!",
          quantity: 1
        },
        {
          key: "lnd-40221330672__Hồng phấn__std__",
          productId: "lnd-40221330672",
          name: "Bó tulip len phối hai cành hoa năm cánh",
          slug: "bo-tulip-len-phoi-hai-canh-hoa-nam-canh",
          image: "/images/decorex/detail/bo-tulip-len-phoi-hai-canh-hoa-nam-canh-01.webp",
          basePrice: 75000,
          extraPrice: 0,
          packagingLabel: "Gói tiêu chuẩn DecoreX + Thiệp tay",
          colorId: "v-tulip",
          colorName: "Hồng phấn",
          colorHex: "#E2B4B1",
          cardMessage: "",
          quantity: 2
        }
      ];
      localStorage.setItem("decorex_cart_v3", JSON.stringify(items));
    })()`;

    await capturePage(cdp, "http://localhost:3000/gio-hang", "05-gio-hang.png", seedCartJs);
    await capturePage(cdp, "http://localhost:3000/thanh-toan", "06-thanh-toan.png");

    cdp.close();
    console.log("ALL 6 FULL-PAGE CHROMIUM SCREENSHOTS CAPTURED!");
  } finally {
    proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
