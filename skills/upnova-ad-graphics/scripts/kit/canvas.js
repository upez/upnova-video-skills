// Canvas style: the top half is one big sheet of grid paper with every widget on it. A camera glides from detail to
// detail and settles, then a pen circles the detail and writes a short note. Ink stays on the paper.
// Everything hangs on named parts ("cart.deal"), so it still lands after the products, prices or deal change.
import { write, noteSize, ellipse, arrow, ink } from "./pen.js";

export const VIEW = { w: 1080, h: 960 };
const CELL = 26, SHARP = 4, GAP = 380, RED = "#F0352B", INK = "#0C110D", EPS = 1e-6;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ease = (x) => { x = clamp(x); return x ** 3 * (x * (6 * x - 15) + 10); }, soft = (x) => { x = clamp(x); return 0.92 * x * x * (3 - 2 * x) + 0.08 * x; };

export function makeCanvas(plan, { page, build, rect, ellipseFor, factsOf }) {
  const world = document.getElementById("world"), grid = document.getElementById("paper").getContext("2d"), top = document.getElementById("pen").getContext("2d");
  const items = {}; let x = 0;
  plan.widgets.forEach((w, i) => {
    const el = document.createElement("div"), at = { x: w.x ?? x, y: w.y ?? [0, 170, 60][i % 3] };
    el.className = "widget sheet"; el.style.width = page + "px"; el.style.zoom = SHARP; el.style.left = at.x + "px"; el.style.top = at.y + "px"; world.append(el);
    items[w.id] = { ...w, el, at }; x = at.x + page + GAP;
  });
  const names = Object.keys(items).join(", "), notes = plan.marks.filter((m) => m.note);
  const item = (id) => items[id] || (() => { throw new Error(`No widget "${id}" on the canvas. There is: ${names}`); })();
  // "cart" is the whole widget, "cart.deal" one part of it. In canvas pixels.
  function where(ref) {
    const [id, ...rest] = ref.split("."), it = item(id);
    if (!rest.length) return { x: it.at.x + page / 2, y: it.at.y + it.h / 2, hw: page / 2, hh: it.h / 2, it };
    const r = rect(it.el, rest.join(".")); return { ...r, x: it.at.x + r.x, y: it.at.y + r.y, it };
  }
  const label = (m) => [m.note].flat().join(" ");
  // "{percent}" and "{saved}" come from the widget, so a note can't disagree with it
  function words(m) {
    const f = factsOf(item(m.by.split(".")[0]), m.from);
    return [m.note].flat().map((s) => s.replace(/\{(\w+)\}/g, (_, k) => f[k] ?? (() => { throw new Error(`Note "${label(m)}": no {${k}} here. This widget has: ${Object.keys(f).map((x) => `{${x}}`).join(", ") || "none"}`); })()));
  }
  // a note sits on the empty paper beside its widget, level with the part it is about. It never covers a widget
  function noteAt(m) {
    const p = where(m.by), size = m.size || 38, s = noteSize(words(m), size), side = m.side || "right", gap = m.arrow === "part" ? 58 : 22, { at, h } = p.it;
    const box = { left: [at.x - gap - s.w, p.y - s.h / 2], right: [at.x + page + gap, p.y - s.h / 2], above: [p.x - s.w / 2, at.y - gap - s.h], below: [p.x - s.w / 2, at.y + h + gap] }[side];
    if (!box) throw new Error(`Note "${label(m)}": side is left, right, above or below.`);
    return { x: box[0], y: box[1], w: s.w, h: s.h, size, side };
  }
  function noteStrokes(m) {
    const n = noteAt(m), text = write(words(m), n.x, n.y, n.size); if (!m.arrow) return text;
    const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    if (m.arrow === "up") return [...arrow([[cx + 4, n.y - 12], [cx + 10, n.y - 48], [cx - 2, n.y - 96]]), ...text];
    if (m.arrow === "down") return [...text, ...arrow([[cx + 4, n.y + n.h + 8], [cx + 10, n.y + n.h + 44], [cx - 2, n.y + n.h + 92]])];
    if (m.arrow !== "part") throw new Error(`Note "${label(m)}": arrow is "part", "up" or "down".`);
    const e = ellipseFor(where(m.by)), a = { left: [[n.x + n.w + 8, cy], [e.x - e.rx - 9, e.y]], right: [[n.x - 8, cy], [e.x + e.rx + 9, e.y]], above: [[cx, n.y + n.h + 4], [e.x, e.y - e.ry - 9]], below: [[cx, n.y - 8], [e.x, e.y + e.ry + 9]] }[n.side];
    const bend = n.side === "left" || n.side === "right" ? [0, -9] : [9, 0], mid = [(a[0][0] + a[1][0]) / 2 + bend[0], (a[0][1] + a[1][1]) / 2 + bend[1]];
    return [...text, ...arrow([a[0], mid, a[1]], 12)];
  }
  // the long black arrow that leads the eye from one widget to the next
  function pathStrokes([from, to]) {
    const a = where(from), b = where(to), right = b.it.at.x > a.it.at.x, p = [right ? a.it.at.x + page + 16 : a.it.at.x - 16, a.y], q = [right ? b.it.at.x - 18 : b.it.at.x + page + 18, b.y], dx = q[0] - p[0], dy = q[1] - p[1];
    return arrow([p, [p[0] + dx * 0.42, p[1] + dy * 0.06], [p[0] + dx * 0.66, p[1] + dy * 0.55], q], 16);
  }

  // ---- camera: [centre x, centre y, width]. The focus is always in the vertical middle
  function stop(s) {
    const f = where(s.focus), over = [s.across || s.focus].flat().flatMap((r) => {
      if (!r.startsWith("note:")) return where(r);
      const n = notes.filter((m) => label(m) === r.slice(5)); if (!n.length) throw new Error(`No note "${r.slice(5)}". Write it as it is in the marks.`);
      return n.map((m) => { const b = noteAt(m); return { x: b.x + b.w / 2, hw: b.w / 2 }; });
    });
    return [(Math.min(...over.map((r) => r.x - r.hw)) + Math.max(...over.map((r) => r.x + r.hw))) / 2, f.y, s.w || 520];
  }
  const lasts = (s) => s.move ?? 1, moving = (t) => plan.camera.slice(1).find((s) => t > s.at + EPS && t < s.at + lasts(s) - 0.12);
  function camera(t) {
    let v = stop(plan.camera[0]);
    for (const s of plan.camera.slice(1)) {
      if (t <= s.at) break; const to = stop(s), k = ease((t - s.at) / lasts(s)), far = Math.hypot(to[0] - v[0], to[1] - v[1]) / Math.max(v[2], to[2]);
      const lift = 1 + 0.16 * Math.max(0, far - 0.7) * Math.sin(Math.PI * k) ** 2;            // a long trip rises a little on the way
      v = [mix(v[0], to[0], k), mix(v[1], to[1], k), Math.exp(mix(Math.log(v[2]), Math.log(to[2]), k)) * lift];
    }
    return v;
  }

  const shown = (m, t) => t >= m.from - EPS && t < (m.to ?? Infinity) - EPS;
  const setup = (t) => { for (const it of Object.values(items)) { build(it.el, it, t); it.h = it.el.getBoundingClientRect().height / (it.el.getBoundingClientRect().width / page); } };
  function paint(t, v, W, H) {
    const k = W / v[2], x0 = v[0] - v[2] / 2, y0 = v[1] - H / k / 2;
    for (const g of [grid, top]) if (g.canvas.width !== W || g.canvas.height !== H) { g.canvas.width = W; g.canvas.height = H; Object.assign(g.canvas.style, { width: W + "px", height: H + "px" }); }
    grid.fillStyle = "#f3f4f2"; grid.fillRect(0, 0, W, H); grid.fillStyle = "rgba(12,17,13,.10)";
    for (let i = Math.floor(x0 / CELL); (i * CELL - x0) * k < W; i++) grid.fillRect((i * CELL - x0) * k - 1, 0, 2, H);
    for (let j = Math.floor(y0 / CELL); (j * CELL - y0) * k < H; j++) grid.fillRect(0, (j * CELL - y0) * k - 1, W, 2);
    world.style.transform = `translate(${-x0 * k}px,${-y0 * k}px) scale(${k / SHARP})`;
    top.setTransform(1, 0, 0, 1, 0, 0); top.clearRect(0, 0, W, H); top.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    for (const m of plan.marks) if (shown(m, t)) {
      const u = (take) => soft((t - m.from) / (m.take || take) + 0.04);
      if (m.circle) { const e = ellipseFor(where(m.circle)), w = clamp(e.ry * 0.13, 2.4, 3.8); ink(top, ellipse(e), u(0.45), w, RED, w * 0.8); }
      else if (m.note) { const w = (m.size || 38) * 0.095; ink(top, noteStrokes(m), u(0.6), w, RED, w * 0.8); }
      else ink(top, pathStrokes(m.path), u(1), 3.6, INK);
    }
    return [x0, y0, k];
  }

  return {
    on: (t) => plan.on.some(([a, b]) => t >= a - EPS && t < b - EPS),
    draw(t) { setup(t); paint(t, camera(t), VIEW.w, VIEW.h); },
    // the whole sheet, with the camera stops numbered
    map(W) {
      const t = Infinity; for (const it of Object.values(items)) it.el.style.willChange = "auto"; setup(t);
      const boxes = [...Object.values(items).map((i) => [i.at.x, i.at.y, page, i.h]), ...notes.filter((m) => shown(m, t)).map((m) => { const n = noteAt(m); return [n.x, n.y, n.w, n.h]; }), ...plan.camera.map((s) => { const v = stop(s), h = v[2] * VIEW.h / VIEW.w; return [v[0] - v[2] / 2, v[1] - h / 2, v[2], h]; })];
      const l = Math.min(...boxes.map((b) => b[0])) - 40, r = Math.max(...boxes.map((b) => b[0] + b[2])) + 40, a = Math.min(...boxes.map((b) => b[1])) - 40, z = Math.max(...boxes.map((b) => b[1] + b[3])) + 40, H = Math.round(W * (z - a) / (r - l));
      const [, , k] = paint(1e9, [(l + r) / 2, (a + z) / 2, r - l], W, H); top.strokeStyle = top.fillStyle = "#2f5bea"; top.textAlign = "center"; top.textBaseline = "middle";
      boxes.slice(-plan.camera.length).forEach(([x, y, w, h], i) => {
        top.fillStyle = "#2f5bea"; top.lineWidth = 3 / k; top.setLineDash([12 / k, 8 / k]); top.strokeRect(x, y, w, h); top.beginPath(); top.arc(x, y, 20 / k, 0, 7); top.fill(); top.fillStyle = "#fff"; top.font = `700 ${22 / k}px Inter`; top.fillText(i + 1, x, y + 1 / k);
      });
      return H;
    },
    warnings() {
      const out = [], ends = (m) => { const on = plan.on.find(([a, b]) => m.from >= a - EPS && m.from < b); return on ? Math.min(m.to ?? Infinity, on[1], ...plan.camera.slice(1).map((s) => s.at).filter((a) => a > m.from)) : null; };
      const inside = (b, t) => { const v = camera(t), h = v[2] * VIEW.h / VIEW.w, e = 4; return b.x - v[0] + v[2] / 2 > e && b.x + b.w - v[0] - v[2] / 2 < -e && b.y - v[1] + h / 2 > e && b.y + b.h - v[1] - h / 2 < -e; };
      const touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, round = (e) => ({ x: e.x - e.rx, y: e.y - e.ry, w: 2 * e.rx, h: 2 * e.ry });
      for (const m of plan.marks) {
        const id = m.circle ? `circle on "${m.circle}" at ${m.from}s` : m.note ? `note "${label(m)}" at ${m.from}s` : `path to "${m.path[1]}" at ${m.from}s`, end = ends(m), t = m.from + (m.take || 0.5);
        if (end === null) { out.push(`${id}: the canvas is off then`); continue; }
        if (m.path) {
          setup(t); const line = pathStrokes(m.path)[0];
          for (const n of notes) { const b = noteAt(n), both = (n.to ?? Infinity) > m.from && (m.to ?? Infinity) > n.from; if (both && line.some(([x, y]) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)) out.push(`${id}: crosses the note "${label(n)}". Start or end it at another part`); }
          continue;
        }
        const go = moving(m.from); if (go) out.push(`${id}: starts while the camera is still moving (it settles at ${(go.at + lasts(go)).toFixed(2)}s)`);
        if (end < t) out.push(`${id}: only ${(end - m.from).toFixed(2)}s on screen, not enough to draw and read it`);
        setup(t); const v = camera(t), box = m.circle ? round(ellipseFor(where(m.circle))) : noteAt(m);
        if (!inside(box, t)) out.push(`${id}: not whole in the picture. Widen "w", or add it to "across"`);
        if (m.circle) {
          const off = Math.round((box.y + box.h / 2 - v[1]) * VIEW.w / v[2]); if (Math.abs(off) > 20) out.push(`${id}: ${Math.abs(off)}px ${off < 0 ? "above" : "below"} the vertical middle`);
          const old = plan.marks.find((o) => o !== m && o.circle && o.from < m.from && shown(o, t) && inside(round(ellipseFor(where(o.circle))), t)); if (old) out.push(`${id}: the circle on "${old.circle}" is still in the picture. Give it a "to"`);
        } else {
          for (const it of Object.values(items)) if (touch(box, { x: it.at.x, y: it.at.y, w: page, h: it.h })) out.push(`${id}: covers the ${it.id} widget. Use another side, or move the widget`);
          for (const o of notes) if (o !== m && shown(o, t) && touch(box, noteAt(o))) out.push(`${id}: written over the note "${label(o)}"`);
        }
      }
      return out;
    },
  };
}
