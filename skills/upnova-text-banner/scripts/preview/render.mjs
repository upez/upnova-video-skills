#!/usr/bin/env node
// Preview text banners on a generic block figure, at 1080x1920, and check that every row fits.
// Usage: node render.mjs <banners.json> --out <folder>
// banners.json: [{ "id": "b1", "rows": ["MY 4-PART", "UPSELL FRAMEWORK"], "color": "green", "object": "top" }]
//   color:  green (default) | dark | red | white
//   object: "top" puts a plain card on the top half and the figure lower, as when proof is on screen
// Writes <out>/<id>.png for each banner, plus <out>/sheet.png with all of them side by side.
// Needs Node 18+ and Chrome or Chromium (set CHROME_PATH if it isn't found). Nothing to install.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), oi = args.indexOf("--out"), out = oi >= 0 ? args[oi + 1] : "";
const file = args.find((a, i) => a.endsWith(".json") && i !== oi + 1);
if (!file || !out) { console.error("Usage: node render.mjs <banners.json> --out <folder>"); process.exit(2); }

const COLORS = { green: ["#C5EEA8", "#0C110D"], dark: ["#0C110D", "#FFFFFF"], red: ["#FA0000", "#FFFFFF"], white: ["#FFFFFF", "#0C110D"] };
const MAX_W = 900, PAD = 40, SIZE = 70, MIN = 58, LINE = 1.12;
const list = JSON.parse(fs.readFileSync(file, "utf8"));
const bad = (m) => { console.error(m); process.exit(2); };
if (!Array.isArray(list) || !list.length) bad("The file must hold a list of banners.");
for (const b of list) {
  if (!/^[\w-]+$/.test(b.id || "") || b.id === "sheet") bad(`Bad id: ${b.id}. Use letters, numbers and dashes.`);
  if (!Array.isArray(b.rows) || !b.rows.length || b.rows.some((r) => typeof r !== "string" || !r.trim())) bad(`${b.id}: rows must be a list of text rows.`);
  if (b.color && !COLORS[b.color]) bad(`${b.id}: color must be one of ${Object.keys(COLORS).join(", ")}.`);
}
if (new Set(list.map((b) => b.id)).size !== list.length) bad("Two banners share an id.");

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
if (!chrome) bad("Chrome not found. Install Google Chrome or set CHROME_PATH.");

const FONT = path.join(HERE, "../../../upnova-illustrations/assets/fonts/Inter-Bold.otf");
const hasFont = fs.existsSync(FONT);
if (!hasFont) console.warn("Inter-Bold.otf not found (upnova-illustrations is not installed next to this skill). Using a fallback font.");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "banner-preview-"));
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CSS = `${hasFont ? `@font-face{font-family:B;src:url("${pathToFileURL(FONT)}")}` : ""}
*{box-sizing:border-box;margin:0}body{background:#fff;font-family:B,Inter,Arial,sans-serif;font-weight:700}
.f{position:relative;width:1080px;height:1920px;overflow:hidden;background:#eff1f3}
.f img{position:absolute;left:0;top:0;width:1080px}
.b{position:absolute;left:50%;transform:translate(-50%,-50%);border-radius:16px;padding:34px ${PAD}px;text-align:center;white-space:nowrap;letter-spacing:-.02em;line-height:${LINE}}
.c{position:absolute;left:35px;top:150px;width:1010px;height:650px;border-radius:28px;background:#d5d9de;border:3px solid #b9bfc7}
.c i{position:absolute;left:60px;height:44px;border-radius:12px;background:#b3bac3}`;
function run(name, extra, html) {
  const page = path.join(tmp, name + ".html"); fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${html}`);
  return new Promise((ok, no) => execFile(chrome, ["--headless=new", "--no-first-run", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--virtual-time-budget=4000",
    ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []), `--user-data-dir=${path.join(tmp, "p-" + name)}`, ...extra, pathToFileURL(page).href],
    { timeout: 45000, maxBuffer: 1e8 }, (e, so) => (e ? no(new Error(`Chrome failed on ${name}: ${e.message}`)) : ok(so))));
}
const frame = (b) => {
  const [bg, ink] = COLORS[b.color || "green"], top = b.object === "top";
  return `<div class="f"><img src="${pathToFileURL(path.join(HERE, "figure.jpg"))}" style="${top ? "top:575px" : ""}">${top ? `<div class="c"><i style="top:70px;width:520px"></i><i style="top:150px;width:760px"></i><i style="top:270px;width:890px;height:300px"></i></div>` : ""}
<div class="b" style="top:${top ? 1545 : 1320}px;background:${bg};color:${ink};font-size:${b.size}px">${b.rows.map(esc).join("<br>")}</div></div>`;
};

let code = 0;
try {
  const spans = list.map((b) => b.rows.map((r) => `<span style="font-size:100px;letter-spacing:-.02em;white-space:nowrap;position:absolute">${esc(r)}</span>`).join("")).join("");
  const dom = await run("measure", ["--dump-dom"], `${spans}<pre id="r"></pre><script>document.fonts.load("700 100px B").then(()=>{r.textContent="W["+[...document.querySelectorAll("span")].map(s=>s.getBoundingClientRect().width).join(",")+"]W"})</script>`);
  const m = dom.match(/W\[([\d.,]+)\]W/); if (!m) throw new Error("Could not measure the text.");
  const widths = m[1].split(",").map(Number);
  let k = 0;
  for (const b of list) {
    const w = Math.max(...b.rows.map(() => widths[k++]));
    const fit = Math.floor(((MAX_W - 2 * PAD) / w) * 100);
    b.size = Math.max(MIN, Math.min(SIZE, fit));
    const notes = [];
    if (fit < MIN) notes.push("A ROW IS TOO LONG: cut words or move one to another row");
    if (b.rows.length > 3) notes.push("MORE THAN 3 ROWS: cut words");
    if (notes.length) code = 1;
    console.log(`${b.id}: ${b.rows.join(" / ")} | ${b.rows.join(" ").trim().split(/\s+/).length} words, ${b.size}px, block ${Math.round((w * b.size) / 100 + 2 * PAD)}px wide${notes.length ? " | " + notes.join("; ") : " | fits"}`);
  }
  fs.mkdirSync(out, { recursive: true });
  const cols = Math.min(4, list.length), rows = Math.ceil(list.length / cols), S = 0.4, gw = Math.round(1080 * S) + 20, gh = Math.round(1920 * S) + 60;
  const jobs = list.map((b) => () => run(b.id, [`--window-size=1080,1920`, `--screenshot=${path.resolve(out, b.id + ".png")}`], frame(b)));
  jobs.push(() => run("sheet", [`--window-size=${cols * gw + 20},${rows * gh + 20}`, `--screenshot=${path.resolve(out, "sheet.png")}`],
    list.map((b, i) => `<div style="position:absolute;left:${20 + (i % cols) * gw}px;top:${20 + Math.floor(i / cols) * gh}px;width:${1080 * S}px;height:${1920 * S + 40}px;overflow:hidden"><div style="font-size:20px;height:36px;color:#0C110D">${esc(b.label || b.id)}</div><div style="zoom:${S}">${frame(b)}</div></div>`).join("")));
  // Three Chromes at a time keeps a laptop responsive.
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await jobs.shift()(); }));
  for (const n of [...list.map((b) => b.id), "sheet"]) if (!fs.existsSync(path.join(out, n + ".png"))) throw new Error(`${n}.png was not written.`);
  console.log(`${list.length} previews and sheet.png in ${path.resolve(out)}`);
} catch (e) { console.error("FAILED: " + e.message); code = 1; }
try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
process.exit(code);
