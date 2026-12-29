#!/usr/bin/env node
// Render hook mocks from spec files. Each spec gives two 1080x1920 pictures:
//   <out>/with-2d-blocks/<id>.jpg   3D block scene + flat 2D blocks, for choosing and editing
//   <out>/avatar-clean/<id>.jpg     the same scene with no 2D blocks, for avatar video generation
//                                   (not written when the spec says "avatar": false, no presenter)
// Usage: node render.mjs <spec.json or folder> [more specs] --out <folder> [--sheet] [--cols 5]
// Needs Node 18+ and Chrome or Chromium (set CHROME_PATH if it isn't found). Nothing to install.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), files = [];
let out = "", sheet = false, cols = 5;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out") out = args[++i];
  else if (args[i] === "--sheet") sheet = true;
  else if (args[i] === "--cols") cols = Number(args[++i]) || 5;
  else if (fs.statSync(args[i]).isDirectory()) files.push(...fs.readdirSync(args[i]).filter((f) => f.endsWith(".json")).sort().map((f) => path.join(args[i], f)));
  else files.push(args[i]);
}
if (!files.length || !out) { console.error("Usage: node render.mjs <spec.json or folder> [more] --out <folder> [--sheet] [--cols 5]"); process.exit(2); }

const specs = files.map((f) => ({ ...JSON.parse(fs.readFileSync(f, "utf8")), id: path.basename(f, ".json") }));
if (new Set(specs.map((s) => s.id)).size !== specs.length) { console.error("Two specs share a file name. Rename one, or its pictures would overwrite the other's."); process.exit(2); }

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
if (!chrome) { console.error("Chrome not found. Install Google Chrome or set CHROME_PATH."); process.exit(2); }

// Inter Bold ships with upnova-illustrations, installed next to this skill.
const FONT = path.join(HERE, "../../../upnova-illustrations/assets/fonts/Inter-Bold.otf");
if (!fs.existsSync(FONT)) console.warn("Inter-Bold.otf not found (upnova-illustrations is not installed next to this skill). Using a fallback font.");

const TYPES = { ".js": "text/javascript", ".html": "text/html; charset=utf-8" };
let finish; const finished = new Promise((r) => (finish = r)), saved = [];
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "POST") {
    const body = []; for await (const c of req) body.push(c); const data = Buffer.concat(body);
    if (url.pathname === "/save") {
      const to = path.resolve(out, url.searchParams.get("name"));
      if (!to.startsWith(path.resolve(out) + path.sep)) { res.writeHead(400).end(); return; }
      fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, data); saved.push(to);
    } else if (url.pathname === "/done") finish(data.toString());
    res.end(); return;
  }
  if (url.pathname === "/job") { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ specs, sheet, cols })); return; }
  const f = url.pathname === "/font" ? FONT : path.join(HERE, url.pathname === "/" ? "index.html" : path.normalize(url.pathname));
  if ((f !== FONT && !f.startsWith(HERE + path.sep)) || !fs.existsSync(f)) { res.writeHead(404).end(); return; }
  res.setHeader("content-type", TYPES[path.extname(f)] || "application/octet-stream"); res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "hook-mock-"));
const child = spawn(chrome, ["--headless=new", "--no-first-run", "--no-default-browser-check", "--enable-unsafe-swiftshader", ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []), `--user-data-dir=${profile}`, `http://127.0.0.1:${server.address().port}/`], { stdio: "ignore" });
child.on("error", (e) => finish(`Chrome did not start: ${e.message}`));
child.on("exit", () => finish("Chrome closed before the mocks were done."));
const timer = setTimeout(() => finish("Timed out. No more pictures arrived."), 60000 + specs.length * 15000);
const error = await finished;
clearTimeout(timer); child.removeAllListeners("exit");
const gone = new Promise((r) => child.once("exit", r)); child.kill(); await Promise.race([gone, new Promise((r) => setTimeout(r, 5000))]);
server.closeAllConnections?.(); server.close();
try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
if (error) { console.error("FAILED: " + error); process.exit(1); }

console.log(`${specs.length} mocks, ${saved.length} pictures in ${path.resolve(out)}`);
for (const s of specs) {
  const left = JSON.stringify((s.overlay || []).map((b) => [b.text].flat().filter(Boolean).join(" "))).match(/\[(?!PROOF NEEDED)[^\]"]+\]/g);
  if (left && !s.template) console.warn(`${s.id}: placeholder text still in place: ${left.join(", ")}`);
}
process.exit(0);
