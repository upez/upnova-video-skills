// Windows style: the presenter fills the frame and is cut out, so store windows can fly in front of them, or sit on the
// wall behind their head. A dashed box marks the detail, a big cursor clicks, a green chip shows the result.
// Boxes, clicks and zooms hang on named parts, so they still land after the products, prices or deal change.
const W = 1080, RED = "#F0352B", EPS = 1e-6, SHUTTER = 0.5;
// where a window can stand: x, y, width, height. "top" and "strip" are on the wall, behind the head
export const SIZES = { big: [40, 330, 1000, 900], small: [40, 96, 500, 450], top: [40, 62, 1000, 740], strip: [40, 50, 1000, 366], comment: [160, 438, 760, 124] };
const WALL = ["top", "strip", "comment"], AWAY = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
const IN = 0.42, OUT = 0.3, MOVE = 0.45;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const out = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * clamp(k))), into = (k) => (k <= 0 ? 0 : 2 ** (10 * (clamp(k) - 1)));
const both = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 2 ** (16 * k - 8) / 2 : (2 - 2 ** (-16 * k + 8)) / 2);
const el = (parent, css = "", tag = "div") => { const e = document.createElement(tag); e.style.cssText = "position:absolute;" + css; parent.append(e); return e; };
const show = (e, on) => { e.style.display = on ? "" : "none"; };

export function makeWindows(list, { page, build, rect, factsOf, fps }) {
  const stage = document.getElementById("stage"), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", 0); svg.setAttribute("height", 0); stage.append(svg);
  // motion blur along the way a thing moves: x and y apart, in pixels
  const blur = (id) => { svg.insertAdjacentHTML("beforeend", `<filter id="${id}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="0 0"/></filter>`); const g = svg.querySelector(`#${id} feGaussianBlur`); return (e, dx, dy) => { const on = Math.hypot(dx, dy) > 3; if (on) g.setAttribute("stdDeviation", `${(Math.abs(dx) * 0.29).toFixed(1)} ${(Math.abs(dy) * 0.29).toFixed(1)}`); e.style.filter = on ? `url(#${id})` : "none"; }; };
  const wins = list.map((o, i) => {
    const box = el(stage, "overflow:visible"), shade = el(box, "inset:0;box-shadow:0 12px 40px rgba(0,0,0,.28)"), clip = el(box, "inset:0;overflow:hidden;background:#fff"), sheet = el(clip, "inset:0"), w = el(sheet, `left:0;top:0;width:${page}px;transform-origin:0 0`); w.className = "widget";
    const marks = (o.boxes || []).map((b) => ({ ...b, el: el(clip, `box-sizing:border-box;border:7px dashed ${RED};background:rgba(240,53,43,.13)`) }));
    const chips = (o.chips || []).map((c) => ({ ...c, el: el(stage, "z-index:5;height:108px;border-radius:6px;background:#d3efcf;color:#1c7a1f;font:700 66px/108px Inter;letter-spacing:-.03em;padding:0 32px;white-space:nowrap") }));
    const cursor = o.clicks?.length && el(stage, "z-index:6;left:0;top:0;transform-origin:0 0"); if (cursor) cursor.innerHTML = '<svg width="24" height="34" viewBox="-3 -3 24 34" style="display:block;margin:-3px;overflow:visible;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))"><path d="M0 0V22L5.2 17.4L9 26L13 24.2L9.3 15.8L16.2 15.4Z" fill="#0b0b0b" stroke="#fff" stroke-width="1.7" stroke-linejoin="round" paint-order="stroke"/></svg>';
    const size0 = o.widget === "comment-box" ? "comment" : "big", views = (o.views?.length ? o.views : [{}]).map((v) => ({ ...v })); let last = size0; for (const v of views) last = v.size ||= last;
    for (const v of views) if (!SIZES[v.size]) throw new Error(`window ${i + 1}: unknown size "${v.size}". Use ${Object.keys(SIZES).join(", ")}.`);
    for (const k of ["enter", "leave"]) if (o[k] && o[k] !== "none" && !AWAY[o[k]]) throw new Error(`window ${i + 1}: ${k} is left, right, top, bottom or none.`);
    return { ...o, i, views, box, shade, clip, sheet, w, marks, chips, cursor, name: `window ${i + 1} (${o.widget})`, enter: o.enter || (size0 === "comment" ? "right" : "bottom"), leave: o.leave || "left", blurBox: blur(`wb${i}`), blurPage: blur(`wp${i}`) };
  });
  const on = (o, t) => t >= o.from - EPS && t < o.to - EPS;
  // [left, top, width] of the page that a window of this shape shows. The focus is in the vertical middle
  function look(o, v) {
    const [, , bw, bh] = SIZES[v.size], w = v.w || page, h = (w * bh) / bw; if (!v.focus) return [(page - w) / 2, v.top || 0, w];
    const r = rect(o.w, v.focus), x = v.across ? rect(o.w, v.across).x : r.x; return [w >= page ? (page - w) / 2 : clamp(x - w / 2, 0, page - w), r.y - h / 2, w];
  }
  // where the window is, and what it shows: [x, y, width, height, left, top, width of the page]
  function at(o, t) {
    let v = [...SIZES[o.views[0].size], ...look(o, o.views[0])];
    for (const n of o.views.slice(1)) { if (t <= n.at) break; const k = both((t - n.at) / (n.move || MOVE)), to = [...SIZES[n.size], ...look(o, n)]; v = v.map((q, i) => (i === 6 ? Math.exp(mix(Math.log(q), Math.log(to[i]), k)) : mix(q, to[i], k))); }
    const go = (dir, k) => { const d = AWAY[dir]; if (!d || k <= 0) return; v[0] += d[0] * k * (d[0] > 0 ? W - v[0] + 60 : v[0] + v[2] + 60); v[1] += d[1] * k * (d[1] > 0 ? 1920 - v[1] + 60 : v[1] + v[3] + 60); };
    go(o.enter, 1 - out((t - o.from) / IN)); if (o.leave !== "none") go(o.leave, into((t - (o.to - OUT)) / OUT)); return v;
  }
  // a window on its way between the wall and the front changes layer when it has arrived
  function wall(o, t) { let v = o.views[0], w = WALL.includes(v.size); for (const n of o.views.slice(1)) { const next = WALL.includes(n.size); if (t >= n.at + (next ? (n.move || MOVE) * 0.7 : 0)) { v = n; w = next; } } return w; }
  const spot = (o, name, t) => { const v = at(o, t), k = v[2] / v[6], r = rect(o.w, name); return [v[0] + (r.x - v[4]) * k, v[1] + (r.y - v[5]) * k, k, r]; };
  const words = (o, c) => c.text.replace(/\{(\w+)\}/g, (_, k) => factsOf(o, c.from + 0.3)[k] ?? (() => { throw new Error(`${o.name}: no {${k}} for this chip.`); })());
  function pointer(o, t) {
    let p = null; const pts = o.clicks.map((c) => { const [x, y] = spot(o, c.part, c.at); return { at: c.at, x: x + 8, y: y + 8 }; });
    pts.forEach((c, i) => {
      const prev = pts[i - 1], near = prev && c.at - prev.at < 1.6, next = pts[i + 1], stays = next && next.at - c.at < 1.6;
      if (t >= c.at - 0.55 && t < c.at) { const k = both((t - c.at + 0.55) / 0.45), a = near ? prev : { x: 1200, y: 1500 }; p = [mix(a.x, c.x, k), mix(a.y, c.y, k)]; }
      else if (t >= c.at && (stays ? t < next.at - 0.55 : t < c.at + 0.45)) { const k = stays ? 0 : into((t - c.at - 0.15) / 0.3); p = [mix(c.x, 1300, k), mix(c.y, c.y + 250, k)]; }
    });
    const press = pts.find((c) => Math.abs(t - c.at) < 0.11); return p && [...p, 5.6 * (press ? 1 - 0.2 * (1 - Math.abs(t - press.at) / 0.11) : 1)];
  }
  function draw(t) {
    for (const o of wins) {
      const live = on(o, t); show(o.box, live); o.chips.forEach((c) => show(c.el, false)); if (o.cursor) show(o.cursor, false); if (!live) continue;
      build(o.w, o, t); const v = at(o, t), k = v[2] / v[6], d = SHUTTER / fps / 2, a = at(o, Math.max(o.from, t - d)), b = at(o, Math.min(o.to, t + d));
      Object.assign(o.box.style, { left: v[0] + "px", top: v[1] + "px", width: v[2] + "px", height: v[3] + "px", zIndex: wall(o, t) ? 1 : 4 });
      const round = o.widget === "comment-box" ? v[3] / 2 + "px" : "8px"; o.shade.style.borderRadius = o.clip.style.borderRadius = round;
      o.w.style.transform = `translate(${-v[4] * k}px,${-v[5] * k}px) scale(${k})`;
      o.blurBox(o.box, b[0] + b[2] / 2 - a[0] - a[2] / 2, b[1] + b[3] / 2 - a[1] - a[3] / 2);
      o.blurPage(o.sheet, (b[4] + b[6] / 2 - a[4] - a[6] / 2) * k, (b[5] - a[5]) * k + (b[6] - a[6]) * k * 0.3);
      for (const m of o.marks) { const q = t >= m.from - EPS && t < m.to - EPS; show(m.el, q); if (!q) continue; const [x, y, s, r] = spot(o, m.part, t), g = 14; Object.assign(m.el.style, { left: x - v[0] - r.hw * s - g + "px", top: y - v[1] - r.hh * s - g + "px", width: 2 * (r.hw * s + g) + "px", height: 2 * (r.hh * s + g) + "px", opacity: clamp((t - m.from) / 0.12 + 0.05) }); }
      for (const c of o.chips) { const q = t >= c.from - EPS && t < c.to - EPS; show(c.el, q); if (!q) continue; const s = words(o, c) + " ^", z = clamp((v[2] - 500) / 500), up = (1 - out((t - c.from) / 0.3)) * 46; if (c.el.textContent !== s) { c.el.textContent = s.slice(0, -1); c.el.insertAdjacentHTML("beforeend", '<svg width="42" height="30" viewBox="0 0 42 30" style="margin-left:8px" fill="none" stroke="#1c7a1f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 24L21 7L36 24"/></svg>'); } const wide = c.el.offsetWidth; Object.assign(c.el.style, { left: mix(v[0] + v[2] + 40, v[0] + v[2] / 2 - wide / 2, z) + "px", top: mix(v[1] + v[3] / 2 - 54, v[1] - 152, z) + up + "px", opacity: clamp((t - c.from) / 0.09 + 0.05) }); }
      if (o.cursor) { const p = pointer(o, t); show(o.cursor, p); if (p) o.cursor.style.transform = `translate(${p[0]}px,${p[1]}px) scale(${p[2]})`; }
    }
  }
  function warnings() {
    const bad = [], marks = [], still = (o, t) => { const a = at(o, t - 0.02), b = at(o, t + 0.02), k = b[2] / b[6]; return Math.max(...a.map((x, i) => Math.abs(x - b[i]) * (i > 3 ? k : 1))) < 12; };
    for (const o of wins) {
      show(o.box, true);
      for (const c of o.clicks || []) { build(o.w, o, c.at); const [x, y] = spot(o, c.part, c.at), v = at(o, c.at); if (!on(o, c.at)) bad.push(`${o.name}: the click on "${c.part}" at ${c.at}s is outside its time`); else if (x < v[0] || x > v[0] + v[2] || y < v[1] || y > v[1] + v[3]) bad.push(`${o.name}: "${c.part}" is out of view when it is clicked at ${c.at}s`); else if (!still(o, c.at)) bad.push(`${o.name}: still moving at the click on "${c.part}" at ${c.at}s`); }
      for (const m of o.marks) {
        const id = `box on "${m.part}" at ${m.from}s`; marks.push({ ...m, id }); if (m.from < o.from - EPS || m.to > o.to + EPS) bad.push(`${id}: runs outside its window (${o.from} to ${o.to}s)`); if (m.to - m.from < 0.4) bad.push(`${id}: only ${(m.to - m.from).toFixed(2)}s on screen, too short to read`);
        for (const t of [m.from + 0.02, m.to - 0.04]) {
          build(o.w, o, t); const v = at(o, t), [x, y, k, r] = spot(o, m.part, t), g = 14, off = Math.round(y - v[1] - v[3] / 2), s = t.toFixed(2) + "s"; if (!still(o, t)) bad.push(`${id}: the window is moving at ${s}`);
          if (v[6] < page - 1 && Math.abs(off) > 20) bad.push(`${id}: ${Math.abs(off)}px ${off < 0 ? "above" : "below"} the vertical middle at ${s}`);
          if (x - r.hw * k - g < v[0] || x + r.hw * k + g > v[0] + v[2] || y - r.hh * k - g < v[1] || y + r.hh * k + g > v[1] + v[3]) bad.push(`${id}: goes past the edge of the window at ${s}`);
        }
        const e = o.w.querySelector(`[data-part="${m.part}"]`), px = Math.max(...[e, ...e.querySelectorAll("*")].map((n) => parseFloat(getComputedStyle(n).fontSize))) * (at(o, m.from + 0.02)[2] / at(o, m.from + 0.02)[6]); if (e.textContent.trim() && px < 34) bad.push(`${id}: its words are only ${Math.round(px)}px tall on a phone screen. Zoom in ("w")`);
      }
      let since = null; for (let t = o.from; t < o.to + 0.1; t += 0.1) { const face = t < o.to && at(o, t)[2] > 700 && !wall(o, t); if (face && since === null) since = t; if (!face && since !== null) { if (t - since > 6) bad.push(`${o.name}: covers the presenter's face for ${(t - since).toFixed(1)}s. Move it to "small", "top" or "strip" sooner`); since = null; } }
      for (const p of wins) if (p.i > o.i) for (let t = Math.max(o.from, p.from) + 0.45; t < Math.min(o.to, p.to) - 0.3; t += 0.1) { const a = at(o, t), b = at(p, t); if (wall(o, t) === wall(p, t) && a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) { bad.push(`${o.name} and ${p.name}: one covers the other at ${t.toFixed(1)}s`); break; } }
    }
    marks.sort((a, b) => a.from - b.from).forEach((m, i) => { const p = marks[i - 1]; if (p && m.from < p.to - EPS) bad.push(`${p.id} and ${m.id} overlap: show one at a time`); });
    return bad;
  }
  return { draw, warnings, any: (t) => wins.some((o) => on(o, t)) };
}
