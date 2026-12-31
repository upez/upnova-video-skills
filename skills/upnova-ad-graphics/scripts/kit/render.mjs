#!/usr/bin/env node
// Render a talking-head draft from a film.json (see references/kit.md).
// Usage: node render.mjs <film.json> --check
//        node render.mjs <film.json> --stills 1.5,3.2 --out sheet.jpg
//        node render.mjs <film.json> --widgets --out widgets.png   (every widget whole, with the film's shop data)
//        node render.mjs <film.json> --map --out map.png           (canvas style: the whole canvas and its camera stops)
//        node render.mjs <film.json> --out draft.mp4 [--workers 4]
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync, execSync, spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), SKILLS = path.join(HERE, "../../..");
const die = (m) => { console.error(m); process.exit(2); };
const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args[i + 1]; };
const file = args[0], out = opt("--out"), check = args.includes("--check"), sheet = args.includes("--widgets"), map = args.includes("--map"), stills = opt("--stills");
if (!file?.endsWith(".json") || (!check && !out)) die("Usage: node render.mjs <film.json> --check | [--stills 1.5,3.2] --out <file>");

const first = (list) => list.find((p) => p && fs.existsSync(p));
const chrome = first([process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium", "/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"]);
if (!chrome) die("Chrome not found. Install Google Chrome or set CHROME_PATH.");
let globalNpm; try { globalNpm = path.join(execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(), "puppeteer-core"); } catch {}
const pp = first([process.env.PUPPETEER_CORE, "/Applications/HyperFrames.app/Contents/Resources/app.asar.unpacked/node_modules/puppeteer-core", globalNpm]);
if (!pp) die("puppeteer-core not found. Run npm i -g puppeteer-core, or set PUPPETEER_CORE.");
const puppeteer = createRequire(import.meta.url)(pp);
const FIGURE = path.join(SKILLS, "upnova-hook-engine/scripts/mock"), FONTS = path.join(SKILLS, "upnova-illustrations/assets/fonts");
if (!fs.existsSync(path.join(FIGURE, "scene.js"))) die("upnova-hook-engine is not installed next to this skill. It holds the stand-in presenter.");
if (!fs.existsSync(path.join(FONTS, "Inter-Bold.otf"))) console.warn("Inter not found (upnova-illustrations is not installed next to this skill). Using a fallback font.");

// ---- read and check the film
const film = JSON.parse(fs.readFileSync(file, "utf8")), base = path.dirname(path.resolve(file)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ad-graphics-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const num = (v, what) => Number.isFinite(v) || die(`${what} must be a number.`);
num(film.seconds, "seconds"); film.captions ||= []; film.shots ||= [];
film.captions.forEach((c, i) => { num(c[0], `caption ${i + 1} start`); num(c[1], `caption ${i + 1} end`); });
for (const h of film.hands || []) if (!["rest", "open", "left", "right", "clasp", "near"].includes(h[1])) die(`Unknown hands "${h[1]}".`);
const assets = [];
const style = film.style || "card"; if (!["card", "canvas", "windows"].includes(style)) die(`Unknown style "${style}". Use canvas, card or windows.`);
if ((style === "canvas") !== !!film.canvas) die(film.canvas ? 'This film has a canvas: set "style": "canvas".' : 'Canvas style needs a "canvas" with widgets, on, camera and marks.');
if ((style === "windows") !== !!film.windows) die(film.windows ? 'This film has windows: set "style": "windows".' : 'Windows style needs "windows".');
if (film.windows && film.shots.length) die('Windows style has no "shots". Put the comment box in "windows" too.');
if (map && !film.canvas) die("--map is for canvas style.");
// product photos are served by number; everything else in a widget is drawn from the data
const photos = (list, where) => (list || []).forEach((p) => { if (!p.image) return; const f = path.resolve(base, p.image); if (!fs.existsSync(f)) die(`${where}: can't find ${p.image}`); p.image = `/asset/${assets.push(f) - 1}`; });
const picture = (d, where) => { if (d?.image) { const p = [{ image: d.image }]; photos(p, where); d.image = p[0].image; } };
photos(film.shop?.products, "shop");
film.shots.forEach((s, i) => {
  const n = `shot ${i + 1}`; num(s.from, `${n}: from`); num(s.to, `${n}: to`); photos(s.data?.products, n); picture(s.data, n);
  (s.views || []).slice(1).forEach((v, j) => num(v.at, `${n}, view ${j + 2}: at`));
  for (const c of s.changes || []) if (!c.set) die(`${n}: a change needs "set".`); else num(c.at, `${n}, change: at`);
  for (const c of s.circles || []) { if (!c.part) die(`${n}: a circle needs a "part".`); num(c.from, `${n}, circle: from`); num(c.to, `${n}, circle: to`); }
});

if (film.canvas) {
  const c = film.canvas, list = (k) => (Array.isArray(c[k]) && c[k].length) || die(`canvas: "${k}" is missing.`); ["widgets", "on", "camera"].forEach(list); c.marks ||= [];
  c.widgets.forEach((w, i) => { if (!w.id || /[.:]/.test(w.id)) die(`canvas widget ${i + 1} needs an "id" without dots.`); photos(w.data?.products, w.id); picture(w.data, w.id); for (const h of w.changes || []) if (!h.set) die(`${w.id}: a change needs "set".`); else num(h.at, `${w.id}, change: at`); });
  c.on.forEach((o, i) => { num(o[0], `canvas on ${i + 1} start`); num(o[1], `canvas on ${i + 1} end`); });
  c.camera.forEach((s, i) => { if (!s.focus) die(`camera stop ${i + 1} needs a "focus".`); if (i) num(s.at, `camera stop ${i + 1}: at`); });
  c.marks.forEach((m, i) => { if ([m.circle, m.note, m.path].filter(Boolean).length !== 1) die(`mark ${i + 1} needs one of circle, note or path.`); if (m.note && !m.by) die(`note ${i + 1} needs "by": the part it is about.`); num(m.from, `mark ${i + 1}: from`); });
}

for (const [i, w] of (film.windows || []).entries()) {
  const n = `window ${i + 1}`; num(w.from, `${n}: from`); num(w.to, `${n}: to`); photos(w.data?.products, n); picture(w.data, n);
  (w.views || []).slice(1).forEach((v, j) => num(v.at, `${n}, view ${j + 2}: at`));
  for (const c of w.changes || []) if (!c.set) die(`${n}: a change needs "set".`); else num(c.at, `${n}, change: at`);
  for (const [k, need] of [["boxes", "part"], ["chips", "text"]]) for (const c of w[k] || []) { if (!c[need]) die(`${n}: each of its ${k} needs "${need}".`); num(c.from, `${n}, ${k}: from`); num(c.to, `${n}, ${k}: to`); }
  for (const c of w.clicks || []) { if (!c.part) die(`${n}: a click needs a "part".`); num(c.at, `${n}, click: at`); }
}
// a filmed presenter: the folder that scripts/cutout.py made
let clip, cut;
if (film.footage) {
  if (!film.windows) die('"footage" is for windows style.');
  const f = typeof film.footage === "string" ? { dir: film.footage } : film.footage; cut = path.resolve(base, f.dir || "");
  if (!fs.existsSync(path.join(cut, "info.json"))) die(`No cutout in ${cut}. Make it with scripts/cutout.py.`);
  film.footage = { ...JSON.parse(fs.readFileSync(path.join(cut, "info.json"), "utf8")), crop: f.crop }; clip = film.footage.clip; film.fps = film.footage.fps;
  if (film.seconds > film.footage.frames / film.fps + 0.05) die(`"seconds" is longer than the clip (${(film.footage.frames / film.fps).toFixed(2)}s).`);
}
const FPS = film.fps || 30, sounds = film.sounds || [];
for (const [i, s] of sounds.entries()) { num(s[0], `sound ${i + 1}: time`); if (!["chime", "tick"].includes(s[1])) die(`Unknown sound "${s[1]}". Use chime or tick.`); }

const TYPES = { ".js": "text/javascript", ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".otf": "font/otf" };
const server = http.createServer((q, a) => {
  const u = decodeURIComponent(q.url.split("?")[0]); let f;
  if (u === "/film.json") { a.setHeader("content-type", "application/json"); a.end(JSON.stringify(film)); return; }
  if (u === "/") f = path.join(HERE, "index.html"); else if (/^\/font\/(Medium|SemiBold|Bold)$/.test(u)) f = path.join(FONTS, `Inter-${u.slice(6)}.otf`); else if (cut && /^\/footage\/(bg|fg)\/\d+\.(jpg|webp)$/.test(u)) f = path.join(cut, u.slice(9)); else if (u.startsWith("/asset/")) f = assets[+u.slice(7)];
  else for (const [p, dir] of [["/kit/", HERE], ["/figure/", FIGURE]]) if (u.startsWith(p)) { const x = path.join(dir, path.normalize("/" + u.slice(p.length))); f = x; }
  if (!f || !fs.existsSync(f)) { a.writeHead(404).end(); return; }
  a.setHeader("content-type", TYPES[path.extname(f).toLowerCase()] || "application/octet-stream"); a.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const open = async () => {
  const b = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 600000, args: ["--hide-scrollbars", "--force-color-profile=srgb", "--enable-unsafe-swiftshader", ...(process.platform === "darwin" ? ["--use-angle=metal"] : []), ...(process.getuid?.() === 0 ? ["--no-sandbox"] : [])] });
  const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 }); let err; p.on("pageerror", (e) => { err = e.message; console.error(e.message); });
  await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction("window.ready", { timeout: 60000 }).catch(() => { throw new Error(err || "The page didn't load."); });
  return { b, p, frame: async (t) => { await p.evaluate((t) => frame(t), t); return Buffer.from(await p.screenshot({ type: "jpeg", quality: 95, optimizeForSpeed: true })); }, warnings: () => p.evaluate(() => warnings()) };
};

const one = await open();
if (sheet) {
  await one.p.setViewport({ width: 1080, height: 3000 }); const files = []; let tall = 0;
  for (const n of await one.p.evaluate(() => preview())) { const h = await one.p.evaluate((n) => preview(n), n), f = path.join(tmp, n + ".png"); await one.p.screenshot({ path: f, clip: { x: 0, y: 0, width: 645, height: h } }); files.push(f); tall = Math.max(tall, h); }
  const n = files.length; execFileSync("ffmpeg", ["-v", "error", "-y", ...files.flatMap((f) => ["-i", f]), "-filter_complex", files.map((_, i) => `[${i}]pad=705:${tall + 60}:30:30:color=0xd9dcdf[p${i}];`).join("") + files.map((_, i) => `[p${i}]`).join("") + `hstack=${n}`, "-frames:v", "1", out]);
  await one.b.close(); console.log("Widgets: " + path.resolve(out)); process.exit(0);
}
if (map) {
  await one.p.setViewport({ width: 2000, height: 3000 }); const h = await one.p.evaluate(() => map(2000));
  await one.p.screenshot({ path: out, clip: { x: 0, y: 0, width: 2000, height: h } }); await one.b.close(); console.log("Canvas map: " + path.resolve(out)); process.exit(0);
}
const warn = await one.warnings();
console.log(warn.length ? "Fix these:\n- " + warn.join("\n- ") : "Checks passed: every circle and note is centred, whole and not in the way.");
if (check) { await one.b.close(); process.exit(warn.length ? 1 : 0); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
if (stills) {
  const ts = stills.split(",").map(Number); let i = 0; for (const t of ts) { num(t, "each still"); fs.writeFileSync(path.join(tmp, `s${String(i++).padStart(3, "0")}.jpg`), await one.frame(t)); }
  const c = Math.min(6, i); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(tmp, "s%03d.jpg"), "-frames:v", "1", "-vf", `scale=400:-1,tile=${c}x${Math.ceil(i / c)}:padding=6`, out]);
  await one.b.close(); console.log("Stills: " + path.resolve(out)); process.exit(0);
}
await one.b.close();
const total = Math.round(film.seconds * FPS), n = Math.max(1, Math.min(+opt("--workers") || 4, total));
const parts = await Promise.all([...Array(n)].map(async (_, k) => {
  const w = await open(), f = path.join(tmp, `part${k}.mp4`);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-vf", "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "20", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", f], { stdio: ["pipe", "inherit", "inherit"] });
  const closed = new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg stopped with code " + c)) : r())));
  for (let i = Math.floor((total * k) / n); i < Math.floor((total * (k + 1)) / n); i++) if (!ff.stdin.write(await w.frame(i / FPS))) await new Promise((r) => ff.stdin.once("drain", r));
  ff.stdin.end(); await closed; await w.b.close(); return f;
}));
fs.writeFileSync(path.join(tmp, "list.txt"), parts.map((f) => `file '${f}'`).join("\n"));
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(tmp, "list.txt"), "-c", "copy", "-movflags", "+faststart", clip || sounds.length ? path.join(tmp, "silent.mp4") : out]);
// voice and sound effects. The effects are kept at -20 dB for the voice level, so they follow a louder or softer voice
if (clip || sounds.length) {
  const voice = clip ? +(spawnSync("ffmpeg", ["-hide_banner", "-i", clip, "-vn", "-af", "silenceremove=stop_periods=-1:stop_threshold=-35dB:stop_duration=0.1,volumedetect", "-f", "null", "-"]).stderr.toString().match(/mean_volume: (\S+) dB/)?.[1] ?? NaN) : -20;
  if (Number.isNaN(voice)) die("The clip has no sound to match the effects to.");
  const files = sounds.map(([, n], i) => path.join(HERE, "sounds", n === "tick" ? `tick-${(i % 3) + 1}.wav` : `${n}.wav`)), LEAD = 0.1;   // the loudest instant of every file is 0.1s in
  const first = clip ? ["-i", clip] : ["-f", "lavfi", "-t", String(film.seconds), "-i", "anullsrc=r=48000:cl=stereo"];
  const lines = sounds.map(([t], i) => `[${i + 2}:a]${t < LEAD ? `atrim=${LEAD - t},asetpts=PTS-STARTPTS,` : ""}volume=${voice + 20}dB,adelay=${Math.round(Math.max(0, t - LEAD) * 1000)}:all=1[s${i}]`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(tmp, "silent.mp4"), ...first, ...files.flatMap((f) => ["-i", f]), "-filter_complex", ["[1:a]aformat=sample_rates=48000:channel_layouts=stereo[v]", ...lines, `[v]${sounds.map((_, i) => `[s${i}]`).join("")}amix=inputs=${sounds.length + 1}:normalize=0:duration=first[a]`].join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-t", String(total / FPS), "-movflags", "+faststart", out]);
}
console.log(`Draft: ${path.resolve(out)} (${total} frames)`); process.exit(0);
