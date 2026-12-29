// Flat 2D blocks: banners, cards, captions, screenshots, steppers. Drawn on their own layer, above
// (or, with "behind": true, just behind) the 3D presenter. The avatar version never calls this file.
const GREEN = "#C5EEA8", INK = "#0C110D", LINE = "#cfd4cb", SOFT = "#e7eae4", MUTE = "#9aa198";
const TONES = {
  green: { bg: GREEN, fg: INK }, dark: { bg: INK, fg: "#ffffff" }, white: { bg: "#ffffff", fg: INK },
};
const font = (px) => `700 ${px}px "Mock Inter", Inter, Helvetica, Arial, sans-serif`;
const tone = (b, d) => TONES[b.tone || d] || TONES[d];

function rr(c, x, y, w, h, r, fill, stroke, lw = 3) {
  c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function shadow(c, on) { c.shadowColor = on ? "rgba(0,0,0,.28)" : "transparent"; c.shadowBlur = on ? 26 : 0; c.shadowOffsetY = on ? 8 : 0; }
function text(c, s, x, y, px, color, { align = "center", maxW } = {}) {
  c.font = font(px); c.letterSpacing = `${-px * 0.025}px`;
  const w = c.measureText(s).width; if (maxW && w > maxW) { px = px * maxW / w; c.font = font(px); c.letterSpacing = `${-px * 0.025}px`; }
  c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = color; c.fillText(s, x, y + px * 0.03);
  return Math.min(w, maxW || w);
}
const lines = (b) => (Array.isArray(b.text) ? b.text : [b.text]).filter(Boolean);
const center = (b) => ({ x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h });

function picture(c, x, y, w, h, o = {}) {      // stand-in for a screenshot, photo or clip
  rr(c, x, y, w, h, o.r ?? 18, o.fill || "#dfe4da"); c.save(); c.beginPath(); c.roundRect(x, y, w, h, o.r ?? 18); c.clip();
  c.fillStyle = "#c9d1c3"; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w * 0.34, y + h * 0.56); c.lineTo(x + w * 0.56, y + h * 0.8); c.lineTo(x + w * 0.74, y + h * 0.62); c.lineTo(x + w, y + h * 0.86); c.lineTo(x + w, y + h); c.fill();
  c.beginPath(); c.arc(x + w * 0.76, y + h * 0.24, Math.min(w, h) * 0.08, 0, 7); c.fill(); c.restore();
  if (o.play) { const r = Math.min(w, h) * 0.13, cx = x + w / 2, cy = y + h * (o.playY || 0.42); c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(cx - r * 0.3, cy - r * 0.45); c.lineTo(cx + r * 0.5, cy); c.lineTo(cx - r * 0.3, cy + r * 0.45); c.fill(); }
}

const DRAW = {
  banner(c, b) {                               // hook banner: one solid block, 1 or 2 rows
    const L = lines(b), t = tone(b, "green"), px = b.size || 66, h = L.length * px * 1.14 + 56, w = b.w || 780, x = b.x - w / 2, y = b.y - h / 2;
    shadow(c, true); rr(c, x, y, w, h, 18, t.bg); shadow(c, false);
    L.forEach((s, i) => text(c, s, b.x, y + 28 + px * 1.14 * (i + 0.5), px, t.fg, { maxW: w - 60 })); return { x, y, w, h };
  },
  card(c, b) { return DRAW.banner(c, { tone: "white", size: 58, ...b }); },
  pill(c, b) { return DRAW.banner(c, { tone: "white", size: 46, w: 380, ...b }); },
  caption(c, b) {                              // plain words, white on footage, ink on light scenes
    const L = lines(b), px = b.size || 58, h = L.length * px * 1.15; let w = 0;
    L.forEach((s, i) => { c.shadowColor = b.ink ? "transparent" : "rgba(0,0,0,.6)"; c.shadowBlur = b.ink ? 0 : 18; w = Math.max(w, text(c, s, b.x, b.y - h / 2 + px * 1.15 * (i + 0.5), px, b.ink ? INK : "#fff", { align: b.align || "center", maxW: b.w || 980 })); });
    c.shadowColor = "transparent"; c.shadowBlur = 0; return { x: (b.align === "left" ? b.x : b.x - w / 2) - 14, y: b.y - h / 2 - 8, w: w + 28, h: h + 16 };
  },
  shot(c, b) {                                 // screenshot, clip or photo placeholder
    const q = center(b); c.save(); c.translate(b.x, b.y); c.rotate(b.tilt || 0); c.translate(-b.x, -b.y);
    shadow(c, true); rr(c, q.x, q.y, b.w, b.h, b.r ?? 18, "#fff"); shadow(c, false);
    const p = b.frame ?? 0; picture(c, q.x + p, q.y + p, b.w - 2 * p, b.h - 2 * p, { r: p ? 4 : b.r, play: b.play, playY: b.number ? 0.5 : 0.36 });
    if (b.blur) { c.fillStyle = "rgba(90,98,88,.55)"; c.beginPath(); c.roundRect(q.x, q.y, b.w, b.h, b.r ?? 18); c.fill(); }
    if (b.number) text(c, String(b.number), b.x, b.y, 150, "#fff");
    const L = lines(b), px = b.size || 40; L.forEach((s, i) => text(c, s, b.x, q.y + b.h * (b.textY || 0.72) + i * px * 1.15, px, INK, { maxW: b.w - 36 })); c.restore(); return q;
  },
  browser(c, b) {                              // page, store or tool window with a grey top bar
    const q = center(b), { x, y, w, h } = q, dark = b.tone === "dark"; shadow(c, true); rr(c, x, y, w, h, 20, dark ? "#15181a" : "#fff"); shadow(c, false);
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 20); c.clip(); c.fillStyle = dark ? "#2a2f31" : SOFT; c.fillRect(x, y, w, 50); c.restore();
    ["#b9beb5", "#b9beb5", "#b9beb5"].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(x + 32 + i * 28, y + 25, 9, 0, 7); c.fill(); });
    const L = lines(b), px = b.size || 46;
    if (dark) { rr(c, x + 28, y + 76, w - 56, 76, 12, null, "#5b6361"); text(c, "> " + L[0], x + 52, y + 114, px, "#fff", { align: "left", maxW: w - 110 }); return q; }
    L.forEach((s, i) => text(c, s, b.x, y + 98 + i * px * 1.15, px, INK, { maxW: w - 80 }));
    const t = y + 92 + L.length * px * 1.15; picture(c, x + 36, t, w - 72, Math.max(40, y + h - t - 110), { r: 12 }); rr(c, b.x - 130, y + h - 88, 260, 60, 30, GREEN); rr(c, b.x - 70, y + h - 64, 140, 12, 6, INK); return q;
  },
  address(c, b) {                              // big address bar
    const q = center(b); shadow(c, true); rr(c, q.x, q.y, b.w, b.h, b.h / 2, "#fff", INK, 6); shadow(c, false); c.fillStyle = GREEN; c.beginPath(); c.arc(q.x + b.h * 0.5, b.y, b.h * 0.22, 0, 7); c.fill();
    text(c, lines(b)[0] || "", q.x + b.h * 0.9, b.y, b.size || 64, INK, { align: "left", maxW: b.w - b.h * 1.3 }); return q;
  },
  levels(c, b) {                               // level pills or numbered stepper
    const n = b.count || 5, w = b.w || 860, x0 = b.x - w / 2;
    if (b.style === "steps") {
      c.fillStyle = "rgba(255,255,255,.85)"; c.fillRect(x0 + 34, b.y - 4, w - 68, 8);
      for (let i = 0; i < n; i++) { const x = x0 + 34 + i * (w - 68) / (n - 1), on = i + 1 === b.active; c.fillStyle = on ? GREEN : INK; c.beginPath(); c.arc(x, b.y, 38, 0, 7); c.fill(); text(c, String(i + 1), x, b.y, 40, on ? INK : "#fff"); }
      return { x: x0 - 14, y: b.y - 48, w: w + 28, h: 96 };
    }
    const g = 22, pw = (w - g * (n - 1)) / n;
    for (let i = 0; i < n; i++) { const on = i + 1 === b.active; shadow(c, true); rr(c, x0 + i * (pw + g), b.y - 42, pw, 84, 14, on ? GREEN : "#fff"); shadow(c, false); text(c, "LV" + (i + 1), x0 + i * (pw + g) + pw / 2, b.y, 46, INK); }
    return { x: x0, y: b.y - 42, w, h: 84 };
  },
  profile(c, b) {                              // account or dashboard card with one big number
    const q = center(b); shadow(c, true); rr(c, q.x, q.y, b.w, b.h, 22, "#fff"); shadow(c, false);
    const r = b.h * 0.3; c.fillStyle = "#c9d1c3"; c.beginPath(); c.arc(q.x + 36 + r, b.y, r, 0, 7); c.fill();
    const x = q.x + 64 + 2 * r, m = b.w - 100 - 2 * r; text(c, lines(b)[0], x, b.y - b.h * 0.16, b.size || 48, INK, { align: "left", maxW: m }); text(c, lines(b)[1] || "", x, b.y + b.h * 0.19, 34, "#5d655c", { align: "left", maxW: m }); return q;
  },
  person(c, b) {                               // flat cutout of a named person
    const q = center(b), { x, y, w, h } = q; c.lineWidth = 12; c.strokeStyle = "#fff"; c.fillStyle = MUTE;
    for (const f of ["stroke", "fill"]) { c.beginPath(); c.roundRect(x, y + h * 0.52, w, h * 0.48, [w * 0.3, w * 0.3, 0, 0]); c[f](); c.beginPath(); c.ellipse(b.x, y + h * 0.27, w * 0.24, h * 0.25, 0, 0, 7); c[f](); }
    lines(b).forEach((s, i) => text(c, s, b.x, y + h * 0.76 + i * 36, 32, "#fff", { maxW: w - 24 })); return q;
  },
  paper(c, b) {                                // lined notebook page
    const q = center(b); c.fillStyle = "#fff"; c.fillRect(q.x, q.y, b.w, b.h); c.fillStyle = "#dfe5ea"; for (let y = q.y + 70; y < q.y + b.h; y += 64) c.fillRect(q.x, y, b.w, 3); c.fillStyle = "#e6b9b4"; c.fillRect(q.x + 76, q.y, 3, b.h); return q;
  },
  timeline(c, b) {
    const w = b.w; c.fillStyle = "#8c948a"; c.fillRect(b.x - w / 2, b.y - 5, w, 10); for (const t of b.ticks || []) { c.fillStyle = GREEN; c.beginPath(); c.arc(t, b.y, 15, 0, 7); c.fill(); } return { x: b.x - w / 2, y: b.y - 20, w, h: 40 };
  },
  reel(c, b) {                                 // spinning film reel or wheel graphic
    const r = b.w / 2; shadow(c, true); c.fillStyle = INK; c.beginPath(); c.arc(b.x, b.y, r, 0, 7); c.fill(); shadow(c, false); c.fillStyle = "#e8ebe5"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(b.x + Math.cos(i * 1.047) * r * 0.62, b.y + Math.sin(i * 1.047) * r * 0.62, r * 0.2, 0, 7); c.fill(); } c.fillStyle = GREEN; c.beginPath(); c.arc(b.x, b.y, r * 0.16, 0, 7); c.fill(); return { x: b.x - r, y: b.y - r, w: b.w, h: b.w };
  },
  arrow(c, b) {                                // label with an arrow to a point
    const q = DRAW.pill(c, b), [tx, ty] = b.to, sx = b.x, sy = ty > b.y ? q.y + q.h : q.y, a = Math.atan2(ty - sy, tx - sx); c.lineCap = "round"; c.lineJoin = "round";
    for (const [k, w] of [[INK, 22], [GREEN, 12]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(sx, sy + (ty > b.y ? 14 : -14)); c.lineTo(tx, ty); c.moveTo(tx - 40 * Math.cos(a - 0.6), ty - 40 * Math.sin(a - 0.6)); c.lineTo(tx, ty); c.lineTo(tx - 40 * Math.cos(a + 0.6), ty - 40 * Math.sin(a + 0.6)); c.stroke(); } return q;
  },
  rows(c, b) {                                 // page or cart content on a phone screen
    const q = center(b); let y = q.y; const x = q.x, w = b.w;
    for (const k of b.rows) {
      if (k === "title") { rr(c, b.x - w * 0.22, y, w * 0.44, 20, 10, INK); y += 50; }
      else if (k === "image") { picture(c, x, y, w, w * 0.8, { r: 14 }); y += w * 0.8 + 26; }
      else if (k === "item") { picture(c, x, y, 84, 84, { r: 12 }); rr(c, x + 104, y + 14, w * 0.5, 18, 9, INK); rr(c, x + 104, y + 48, w * 0.3, 16, 8, LINE); y += 110; }
      else if (k === "bar") { rr(c, x, y, w, 96, 14, SOFT); rr(c, x + 18, y + 20, w * 0.7, 16, 8, INK); rr(c, x + 18, y + 56, w - 36, 18, 9, "#fff"); rr(c, x + 18, y + 56, (w - 36) * 0.62, 18, 9, GREEN); y += 122; }
      else if (k === "text") { rr(c, x, y, w * 0.78, 18, 9, INK); rr(c, x, y + 34, w * 0.6, 16, 8, LINE); y += 76; }
      else if (k === "total") { rr(c, x, y, w * 0.3, 20, 10, INK); rr(c, x + w * 0.72, y, w * 0.28, 20, 10, INK); y += 50; }
      else if (k === "drawer") { c.fillStyle = "rgba(12,17,13,.35)"; c.fillRect(x - 32, q.y - 32, w + 64, b.h + 64); c.fillStyle = "#fff"; c.fillRect(x + w * 0.24, q.y - 32, w * 0.76 + 32, b.h + 64); picture(c, x + w * 0.32, q.y + 70, 80, 80, { r: 10 }); rr(c, x + w * 0.32, q.y + 20, w * 0.3, 20, 10, INK); rr(c, x + w * 0.32 + 96, q.y + 84, w * 0.28, 16, 8, INK); rr(c, x + w * 0.32 + 96, q.y + 116, w * 0.18, 14, 7, LINE); }
    }
    const bx = b.rows.includes("drawer") ? x + w * 0.32 : x; rr(c, bx, q.y + b.h - 62, x + w - bx, 62, 31, GREEN); rr(c, (bx + x + w) / 2 - 50, q.y + b.h - 38, 100, 14, 7, INK); return q;
  },
  letter(c, b) {                               // "A  Slides in" style label
    const L = lines(b); c.font = font(38); c.letterSpacing = "-0.95px"; const w = c.measureText(L[0]).width + 106, x = b.x - w / 2; shadow(c, true); rr(c, x, b.y - 36, w, 72, 16, "#fff"); shadow(c, false); c.fillStyle = b.tone === "green" ? GREEN : INK; c.beginPath(); c.arc(x + 42, b.y, 24, 0, 7); c.fill(); text(c, b.letter, x + 42, b.y, 28, b.tone === "green" ? INK : "#fff"); text(c, L[0], x + 80, b.y, 38, INK, { align: "left" }); return { x, y: b.y - 36, w, h: 72 };
  },
};

// A block with "at": 0.5 is not on frame 1. It gets a dashed outline and a time tag.
function lateTag(c, q, at) {
  const p = 10, s = `in at ${at}s`; c.save(); c.setLineDash([20, 14]); rr(c, q.x - p, q.y - p, q.w + 2 * p, q.h + 2 * p, 20, null, "#fff", 9); rr(c, q.x - p, q.y - p, q.w + 2 * p, q.h + 2 * p, 20, null, INK, 5); c.restore();
  c.font = font(32); c.letterSpacing = "-0.8px"; const w = c.measureText(s).width + 32, x = Math.max(12, Math.min(1068 - w, q.x + q.w + p - w)), y = Math.max(10, q.y - p - 26); rr(c, x, y, w, 50, 25, INK, "#fff", 4); text(c, s, x + w / 2, y + 25, 32, "#fff");
}

export function drawOverlay(c, blocks, behind) {
  for (const b of blocks) {
    if (!!b.behind !== behind) continue;
    if (!DRAW[b.type]) throw new Error(`Unknown 2D block "${b.type}". Use one of: ${Object.keys(DRAW).join(", ")}`);
    c.save(); const q = DRAW[b.type](c, b); c.restore();
    if (b.at) { c.save(); lateTag(c, q, b.at); c.restore(); }
  }
}
export { font, INK };
