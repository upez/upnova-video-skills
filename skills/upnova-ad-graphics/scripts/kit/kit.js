// Draws one frame of a talking-head draft: stand-in presenter, widgets, circle, caption, banner.
// Three styles: "card" (one widget at a time, here), "canvas" (one sheet and a moving camera, canvas.js) and
// "windows" (store windows in front of and behind the presenter, windows.js).
// Widgets are live HTML built from data, so circles and zooms follow a named part wherever it lands.
import { renderScene } from "/figure/scene.js";
import { ellipse as loop, ink } from "./pen.js";
import { makeCanvas, VIEW } from "./canvas.js";
import { makeWindows } from "./windows.js";
import { SHOP } from "./widgets/common.js";
import * as bundleBuilder from "./widgets/bundle-builder.js";
import * as cart from "./widgets/cart.js";
import * as crossSell from "./widgets/cross-sell.js";
import * as shopPage from "./widgets/shop-page.js";
import * as commentBox from "./widgets/comment-box.js";
import * as report from "./widgets/report.js";
import * as picture from "./widgets/picture.js";

const WIDGETS = { "bundle-builder": bundleBuilder, cart, "cross-sell": crossSell, "shop-page": shopPage, "comment-box": commentBox, report, picture };
const PAGE = 430;                                             // widgets are 430 pixels wide
const WIN = { x: 35, y: 150, w: 1010, h: 690 };               // the graphic's area, above the presenter
const CHEST = { x: 120, y: 1335, w: 840, h: 137 };            // where an overlay widget sits on the presenter
const RED = "#F0352B", BIG = { head: { x: 540, y: 515, h: 470 } }, SMALL = { head: { x: 540, y: 1035, h: 300 } }, LOW = { head: { x: 540, y: 1146, h: 262 } }, WALL = { head: { x: 540, y: 790, h: 380 } };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const during = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
const $ = (id) => document.getElementById(id), show = (el, on) => { el.style.display = on ? "" : "none"; };

const film = await (await fetch("/film.json")).json(), fps = film.fps || 30;
await Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 40px Inter`)));
const dataOf = (s) => ({ ...SHOP, ...WIDGETS[s.widget].defaults, ...film.shop, ...s.data });
const uses = [...film.shots, ...(film.canvas?.widgets || []), ...(film.windows || [])];
for (const s of uses) if (!WIDGETS[s.widget]) throw new Error(`Unknown widget "${s.widget}". Use one of: ${Object.keys(WIDGETS).join(", ")}`);
if (film.canvas) for (const s of film.shots) if (!WIDGETS[s.widget].overlay) throw new Error(`"${s.widget}" is in shots, but this film is in canvas style. Put it on the canvas. Only the comment box can be a shot.`);
await Promise.all(uses.flatMap((s) => dataOf(s).products).filter((p) => p.image).map((p) => { const i = new Image(); i.src = p.image; return i.decode(); }));

for (const s of uses) if (WIDGETS[s.widget].needsImage) { if (!s.data?.image) throw new Error(`"${s.widget}" needs data.image.`); const i = new Image(); i.src = s.data.image; await i.decode(); s.data.size = [i.naturalWidth, i.naturalHeight]; }

// ---- stand-in presenter: hands [left, right] in metres, always above the table
const POSES = {
  rest: [[-0.13, 0.765, 0.36], [0.12, 0.765, 0.38]], open: [[-0.17, 0.82, 0.34], [0.17, 0.82, 0.34]],
  left: [[-0.16, 0.845, 0.35], [0.12, 0.765, 0.37]], right: [[-0.13, 0.765, 0.36], [0.16, 0.845, 0.35]],
  clasp: [[-0.045, 0.79, 0.37], [0.045, 0.79, 0.38]], near: [[-0.1, 0.83, 0.36], [0.1, 0.83, 0.36]],
};
const AUTO = ["open", "near", "left", "rest", "right", "near"];
const hands = film.hands || [[0, "rest"], ...film.captions.filter((_, i) => i % 2 === 0).map((c, i) => [c[0], AUTO[i % AUTO.length]])];
function presenter(t) {
  const i = Math.max(0, hands.findLastIndex((h) => t >= h[0])), a = POSES[hands[Math.max(0, i - 1)][1]], b = POSES[hands[i][1]];
  const k = i ? smooth((t - hands[i][0]) / 0.42) : 1, talk = during(t, 0, film.banner?.until || 0) || film.captions.some((c) => during(t, c[0], c[1])) ? 1 : 0.35;
  let beat = 0; for (const [s] of film.captions) if (t >= s && t < s + 0.5) beat = Math.sin(((t - s) / 0.5) * Math.PI) ** 2;
  return {
    pose: a.map((h, j) => h.map((v, n) => mix(v, b[j][n], k) + (n === 1 && b[j][1] > 0.78 ? 0.006 * Math.sin(t * 5.1 + j * 2) * talk : n === 0 ? 0.004 * Math.sin(t * 2.3 + j) : 0))),
    nod: 0.02 + 0.055 * beat + 0.012 * Math.sin(t * 3.7) * talk, turn: 0.07 * Math.sin(t * 0.9) + 0.03 * Math.sin(t * 2.1),
    tilt: 0.028 * Math.sin(t * 1.3 + 0.6), yaw: 0.03 * Math.sin(t * 0.7), lean: 0.025 + 0.012 * Math.sin(t * 0.8),
  };
}

// ---- widget: state now. "items" is the settled value, "itemsNow" the moving one, "k" how far the last change has got
function stateAt(shot, t) {
  const s = { ...WIDGETS[shot.widget].defaults.state, ...shot.state }, now = { ...s }; let k = 1;
  for (const c of shot.changes || []) if (t >= c.at - 1e-6) {
    k = smooth((t - c.at) / (c.take || 0.3));
    for (const [key, to] of Object.entries(c.set)) { now[key] = mix(s[key], to, k); s[key] = to; }
  }
  return { ...s, ...Object.fromEntries(Object.entries(now).map(([key, v]) => [key + "Now", v])), k };
}
const last = new Map();
function build(w, shot, t) {
  const html = WIDGETS[shot.widget].render(dataOf(shot), stateAt(shot, t));
  if (html !== last.get(w)) { w.innerHTML = html; last.set(w, html); }
  for (const h of shot.hide || []) for (const n of h.parts) find(w, n).style.visibility = shot.hide.some((q) => q.parts.includes(n) && during(t, q.from ?? 0, q.to ?? Infinity)) ? "hidden" : "";
}
function find(w, name) {
  const el = w.querySelector(`[data-part="${name}"]`);
  if (!el) throw new Error(`No part "${name}". This widget has: ${[...w.querySelectorAll("[data-part]")].map((e) => e.dataset.part).join(", ")}`);
  return el;
}
// where a named part is, in widget pixels, however far the widget is zoomed
function rect(w, name) { const o = w.getBoundingClientRect(), r = find(w, name).getBoundingClientRect(), k = o.width / PAGE; return { x: (r.x - o.x + r.width / 2) / k, y: (r.y - o.y + r.height / 2) / k, hw: r.width / 2 / k, hh: r.height / 2 / k }; }

// ---- centred zoom: the named part lands in the vertical middle of the graphic. [left, top, width] in widget pixels
function viewOf(v) {
  const w = v.w || PAGE; if (!v.focus) return [(PAGE - w) / 2, v.top || 0, w];
  const w0 = $("widget"), r = rect(w0, v.focus), x = v.across ? rect(w0, v.across).x : r.x;   // side to side: around "across" if given, never past the page
  return [w >= PAGE ? (PAGE - w) / 2 : clamp(x - w / 2, 0, PAGE - w), r.y - (w * WIN.h) / WIN.w / 2, w];
}
function viewAt(shot, t) {
  const views = shot.views || [{}]; let v = viewOf(views[0]);
  for (const n of views.slice(1)) if (t > n.at) { const k = inOut((t - n.at) / (n.move || 0.3)), to = viewOf(n); v = v.map((q, i) => mix(q, to[i], k)); }
  return v;
}

// ---- circle: fits itself around a named part without touching it, hand-drawn look
function ellipse(r) {
  const q = r.hw > 150 ? 5 : 2.8, ry = r.hh * 1.12 + 6, rx = r.hw / (1 - (r.hh / ry) ** q) ** (1 / q) + 3;
  return { x: r.x, y: r.y, rx: rx * 1.03, ry: ry * 1.06, q };
}
function drawShot(shot, t) {
  build($("widget"), shot, t);
  const over = WIDGETS[shot.widget].overlay, box = over ? CHEST : WIN, v = over ? [0, 0, PAGE] : viewAt(shot, t), s = box.w / v[2], h = $("widget").offsetHeight;
  // the widget ends at its real edges; past them the grid shows
  const x = Math.max(box.x, box.x - v[0] * s), y = Math.max(box.y, box.y - v[1] * s), r = Math.min(box.x + box.w, box.x + (PAGE - v[0]) * s), b = Math.min(box.y + box.h, box.y + (h - v[1]) * s);
  for (const id of ["panel", "shadow"]) Object.assign($(id).style, { left: x + "px", top: y + "px", width: Math.max(0, r - x) + "px", height: Math.max(0, b - y) + "px", borderRadius: over ? "80px" : "30px" });
  $("widget").style.transform = `translate(${box.x - v[0] * s - x}px,${box.y - v[1] * s - y}px) scale(${s})`;
  const g = $("ink").getContext("2d"); g.clearRect(0, 0, 1080, 1920); g.save(); g.beginPath(); g.rect(0, box.y, 1080, box.h); g.clip(); g.translate(box.x - v[0] * s, box.y - v[1] * s); g.scale(s, s);
  for (const c of shot.circles || []) if (during(t, c.from, c.to)) ink(g, loop(ellipse(rect($("widget"), c.part))), smooth((t - c.from) / 0.25 + 0.06), 9 / s, RED, 7 / s);
  g.restore();
}

// ---- rough captions and banner, for timing only
function fit(el, px, max) { el.style.fontSize = px + "px"; const w = el.offsetWidth; if (w > max) el.style.fontSize = (px * max) / w + "px"; el.style.left = (1080 - el.offsetWidth) / 2 + "px"; }
function drawWords(t, small) {
  const c = film.captions.find((c) => during(t, c[0], c[1])), el = $("caption"), b = $("banner"), up = film.banner && t < film.banner.until - 1e-6; show(el, c); show(b, up);
  if (windows) {   // a small white pill on the chest, and the banner as frosted glass tucked behind the head
    if (c) { el.textContent = c[2].replace("|", " "); fit(el, 50, 900); el.style.top = 1296 + "px"; }
    if (up) { b.textContent = film.banner.rows.join(" "); fit(b, 55, 1010); b.style.top = (film.banner.y ?? 500) - 760 * Math.max(0, 2 ** (10 * ((t - film.banner.until) / 0.3))) + "px"; }
    return;
  }
  if (c) { const [a, rest] = c[2].split("|"); el.textContent = ""; if (rest === undefined) el.textContent = a; else { const p = document.createElement("span"); p.className = "pill"; p.textContent = a; el.append(p, rest); } fit(el, rest === undefined ? 94 : 88, 960); el.style.top = ({ card: 1438, canvas: 1486 }[small] || 1213) - el.offsetHeight / 2 + "px"; }
  if (up) { b.textContent = ""; for (const r of film.banner.rows) { const d = document.createElement("div"); d.textContent = r; b.append(d); } fit(b, 68, 980); b.style.top = 1320 - b.offsetHeight / 2 + "px"; }
}

const canvas = film.canvas && makeCanvas(film.canvas, { page: PAGE, build, rect, ellipseFor: ellipse, factsOf: (w, t) => WIDGETS[w.widget].facts?.(dataOf(w), stateAt(w, t)) || {} });
const windows = film.windows && makeWindows(film.windows, { page: PAGE, build, rect, fps, factsOf: (o, t) => WIDGETS[o.widget].facts?.(dataOf(o), stateAt(o, t)) || {} });
if (windows) $("stage").classList.add("windows");
const pen = $("figure").getContext("2d");
// filmed presenter: the clip behind the windows, and the presenter cut out of it on top (scripts/cutout.py)
const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
async function footage(t) {
  const f = film.footage, n = String(Math.min(f.frames, Math.round(t * f.fps) + 1)).padStart(5, "0"), [bg, fg] = await Promise.all([load(`/footage/bg/${n}.jpg`), load(`/footage/fg/${n}.webp`)]);
  const g = $("clip").getContext("2d"), w = f.crop?.w || f.width, box = [f.crop?.x ?? (f.width - w) / 2, f.crop?.y ?? 0, w, (w * 1920) / 1080];
  g.drawImage(bg, ...box, 0, 0, 1080, 1920); pen.clearRect(0, 0, 1080, 1920); pen.drawImage(fg, ...box, 0, 0, 1080, 1920);
}
window.frame = async (t) => {
  if (windows) {
    if (film.footage) await footage(t); else { pen.clearRect(0, 0, 1080, 1920); pen.drawImage(renderScene({ presenter: presenter(t), props: [{ type: "desk" }], camera: WALL }).cutout, 0, 0); }
    show($("clip"), film.footage); for (const id of ["grid", "sheet", "panel", "shadow", "ink"]) show($(id), false);
    windows.draw(t); drawWords(t); return;
  }
  show($("clip"), false);
  const shot = film.shots.find((s) => during(t, s.from, s.to)), small = canvas?.on(t) ? "canvas" : shot && !WIDGETS[shot.widget].overlay ? "card" : "";
  pen.clearRect(0, 0, 1080, 1920); pen.drawImage(renderScene({ presenter: presenter(t), props: [{ type: "desk" }], camera: { card: SMALL, canvas: LOW }[small] || BIG }).cutout, 0, 0);
  show($("grid"), small === "card"); show($("sheet"), small === "canvas"); for (const id of ["panel", "shadow", "ink"]) show($(id), shot);
  if (shot) drawShot(shot, t);
  if (small === "canvas") canvas.draw(t);
  drawWords(t, small);
};
// Things the eye would catch, checked before rendering.
window.warnings = () => {
  const out = canvas ? canvas.warnings() : windows ? windows.warnings() : [], all = [];
  for (const s of film.shots) for (const c of s.circles || []) {
    all.push(c); const id = `circle on "${c.part}" at ${c.from}s`, over = WIDGETS[s.widget].overlay;
    if (c.from < s.from || c.to > s.to) out.push(`${id}: runs outside its shot (${s.from} to ${s.to}s)`);
    if (!over) for (const t of [Math.min(c.from + 0.3, c.to), c.to - 0.04]) {   // a wide shot may scroll its circle away on purpose
      build($("widget"), s, t); const v = viewAt(s, t), zoomed = v[2] < PAGE - 1, k = WIN.w / v[2], e = ellipse(rect($("widget"), c.part)), y = (e.y - v[1]) * k, off = Math.round(y - WIN.h / 2);
      if (zoomed && Math.abs(off) > 20) out.push(`${id}: ${Math.abs(off)}px ${off < 0 ? "above" : "below"} the vertical middle at ${t.toFixed(2)}s`);
      if ((zoomed || t < c.from + 0.31) && ((e.x - e.rx - v[0]) * k < -35 || (e.x + e.rx - v[0]) * k > WIN.w + 35 || y - e.ry * k < -4 || y + e.ry * k > WIN.h + 4)) out.push(`${id}: goes past the edge of the graphic at ${t.toFixed(2)}s`);
    }
  }
  all.sort((a, b) => a.from - b.from).forEach((c, i) => { const p = all[i - 1]; if (p && c.from < p.to - 1e-6) out.push(`circles on "${p.part}" and "${c.part}" overlap: show one at a time`); });
  return [...new Set(out)];
};
// every widget whole, with this film's shop data
window.preview = (name) => {
  for (const el of $("stage").children) show(el, el.id === "panel"); const w = $("widget"), p = $("panel");
  if (name === undefined) return Object.keys(WIDGETS).filter((n) => !WIDGETS[n].needsImage);
  build(w, { widget: name, state: WIDGETS[name].overlay ? { typed: 1 } : { items: 2 } }, 0); w.style.zoom = 1.5;
  Object.assign(p.style, { left: 0, top: 0, width: "645px", height: w.offsetHeight * 1.5 + "px", borderRadius: 0 }); $("stage").style.height = document.body.style.height = "auto"; $("stage").style.minHeight = "3000px";
  return Math.ceil(w.offsetHeight * 1.5);
};
// the whole canvas with its camera stops
window.map = (width) => { for (const el of $("stage").children) show(el, el.id === "sheet"); const h = canvas.map(width); for (const id of ["stage", "sheet"]) Object.assign($(id).style, { width: width + "px", height: h + "px" }); return h; };
window.ready = true;
