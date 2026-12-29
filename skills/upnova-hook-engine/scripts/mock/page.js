import { renderScene, W, H } from "./scene.js";
import { drawOverlay, font, INK } from "./overlay.js";

const jpg = (cv) => cv.convertToBlob({ type: "image/jpeg", quality: 0.9 });
const save = (name, blob) => fetch(`/save?name=${encodeURIComponent(name)}`, { method: "POST", body: blob });

function withBlocks(spec, s) {
  const cv = new OffscreenCanvas(W, H), c = cv.getContext("2d"), blocks = spec.overlay || [], w = spec.window;
  if (w) {                                     // presenter in a window, 2D canvas around it
    c.fillStyle = w.canvas || "#eef0ec"; c.fillRect(0, 0, W, H); drawOverlay(c, blocks, true);
    const put = (img) => c.drawImage(img, w.x - w.sx * w.scale, w.y - w.sy * w.scale, W * w.scale, H * w.scale);
    c.save(); c.beginPath(); c.roundRect(w.x, w.y, w.w, w.h, w.r || 0); c.clip(); put(s.full); c.restore();
    if (w.pop) { c.save(); c.beginPath(); c.rect(w.x, 0, w.w, w.y + 2); c.clip(); put(s.cutout); c.restore(); }
  } else {
    c.drawImage(s.full, 0, 0);
    if (blocks.some((b) => b.behind)) { drawOverlay(c, blocks, true); c.drawImage(s.cutout, 0, 0); }
  }
  drawOverlay(c, blocks, false); return cv;
}

function sheet(items, cols, label) {
  const tw = 270, th = 480, g = 24, cap = label ? 64 : 0, rows = Math.ceil(items.length / cols), cv = new OffscreenCanvas(cols * (tw + g) + g, rows * (th + g + cap) + g), c = cv.getContext("2d");
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = "high";
  items.forEach((it, i) => { const x = g + (i % cols) * (tw + g), y = g + Math.floor(i / cols) * (th + g + cap); c.drawImage(it.cv, x, y, tw, th); c.strokeStyle = "#c9cec6"; c.strokeRect(x, y, tw, th); if (label) { c.fillStyle = INK; c.textBaseline = "top"; c.font = font(20); c.fillText(it.a, x, y + th + 10, tw); c.font = font(16).replace("700", "400"); c.fillText(it.b, x, y + th + 36, tw); } });
  return cv;
}

try {
  const job = await (await fetch("/job")).json();
  await document.fonts.load('700 40px "Mock Inter"').catch(() => {});
  const all = [];
  for (const spec of job.specs) {
    try {
      const s = renderScene(spec.scene), two = withBlocks(spec, s);
      await save(`with-2d-blocks/${spec.id}.jpg`, await jpg(two));
      if (spec.avatar !== false) await save(`avatar-clean/${spec.id}.jpg`, await jpg(s.full));
      const a = spec.label || spec.id, b = spec.mechanism || ""; all.push({ cv: two, a, b, clean: spec.avatar !== false && { cv: s.full, a, b: "2D blocks removed" } });
    } catch (e) { throw new Error(`${spec.id}: ${e.message}`); }
  }
  if (job.sheet) {
    await save("sheet-with-2d-blocks.jpg", await jpg(sheet(all, job.cols, true)));
    const clean = all.map((x) => x.clean).filter(Boolean);
    if (clean.length) await save("sheet-avatar-clean.jpg", await jpg(sheet(clean, job.cols, true)));
  }
  await fetch("/done", { method: "POST" });
} catch (e) { await fetch("/done", { method: "POST", body: String(e.message || e) }); }
