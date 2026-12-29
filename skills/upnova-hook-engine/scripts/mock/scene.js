// 3D block scene: a block presenter, simple props and a room, all built from plain solids.
// Nothing here draws text, cards or captions: those live in overlay.js, on their own layer.
import * as T from "./vendor/three.bundle.js";

export const W = 1080, H = 1920;
const HEAD_H = 0.25;            // block head height in metres, hair included
const SKIN = "#d9a987", INK = "#26292c";

const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, ...o });

function box(g, [w, h, d], [x, y, z], color, o = {}) {
  const r = Math.min(o.r ?? 0.012, w / 2.01, h / 2.01, d / 2.01);
  const m = new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 3, r), o.glow ? new T.MeshBasicMaterial({ color }) : mat(color));
  m.position.set(x, y, z);
  if (o.rot) m.rotation.set(...o.rot);
  m.castShadow = !o.glow && !o.noShadow; m.receiveShadow = !o.glow;
  g.add(m); return m;
}
function cyl(g, r, h, at, color, rot = [0, 0, 0]) {
  const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 28), mat(color));
  m.position.set(...at); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
function limb(g, a, b, t, color, over = 0.55) {
  const d = b.clone().sub(a), m = box(g, [t, d.length() + t * over, t], [0, 0, 0], color, { r: t * 0.28 });
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
}

// Where each hand goes, in metres from the point on the floor below the presenter.
// First hand = left side of the picture, second = right side.
const POSES = {
  "desk":        [[-0.17, 0.765, 0.36], [0.15, 0.765, 0.38]],
  "clasped":     [[-0.035, 0.80, 0.36], [0.035, 0.80, 0.37]],
  "chin-clasp":  [[-0.04, 0.93, 0.32], [0.04, 0.93, 0.33]],
  "lap":         [[-0.04, 0.72, 0.33], [0.04, 0.72, 0.34]],
  "talk-left":   [[-0.27, 0.90, 0.34], [0.17, 0.765, 0.36]],
  "talk-both":   [[-0.27, 0.92, 0.32], [0.27, 0.90, 0.32]],
  "mic-right":   [[-0.24, 0.80, 0.30], [0.03, 1.06, 0.24]],
  "mic-left":    [[-0.03, 1.06, 0.24], [0.22, 0.80, 0.30]],
  "mic-open":    [[-0.03, 1.06, 0.24], [0.27, 0.92, 0.32]],
  "selfie-right":[[-0.20, 0.70, 0.22], [0.36, 1.12, 0.62]],
  "selfie-left": [[-0.36, 1.12, 0.62], [0.20, 0.70, 0.22]],
  "count":       [[-0.05, 1.03, 0.25], [0.27, 1.05, 0.28]],
  "point-up":    [[-0.22, 1.08, 0.28], [0.17, 0.765, 0.36]],
};

function presenter(g, p = {}) {
  const top = p.top || "#4a5058", hair = p.hair || "#3a2e28", pants = p.pants || "#3c4350";
  const lift = p.standing ? 0.42 : 0, v = (a) => new T.Vector3(a[0], a[1] + lift, a[2]);
  const root = new T.Group();
  box(root, [0.40, 0.50, 0.21], [0, 0.80 + lift, 0], top, { r: 0.055 });
  box(root, [0.105, 0.12, 0.105], [0, 1.09 + lift, 0.005], SKIN, { r: 0.03 });
  // head: face block, hair block, eyes and nose so the facing direction is obvious
  const head = new T.Group(); head.position.set(0, 1.25 + lift, 0.015);
  box(head, [0.165, 0.215, 0.18], [0, -0.0175, 0], SKIN, { r: 0.035 });
  box(head, [0.182, 0.075, 0.2], [0, 0.0875, -0.006], hair, { r: 0.03 });
  box(head, [0.182, 0.15, 0.075], [0, 0.035, -0.07], hair, { r: 0.03 });
  if (p.longHair) for (const s of [-1, 1]) box(head, [0.045, 0.34, 0.1], [s * 0.098, -0.09, -0.03], hair, { r: 0.02 });
  if (p.beard) box(head, [0.15, 0.075, 0.12], [0, -0.092, 0.042], hair, { r: 0.028 });
  if (p.cap) { box(head, [0.19, 0.07, 0.21], [0, 0.098, -0.004], p.cap, { r: 0.03 }); box(head, [0.15, 0.016, 0.09], [0, 0.068, 0.13], p.cap, { r: 0.007 }); }
  for (const s of [-1, 1]) box(head, [0.02, 0.02, 0.01], [s * 0.038, 0.004, p.glasses ? 0.099 : 0.09], INK, { r: 0.004 });
  if (p.glasses) { for (const s of [-1, 1]) box(head, [0.062, 0.044, 0.006], [s * 0.038, 0.004, 0.097], "#5f93a6", { r: 0.002 }); box(head, [0.02, 0.008, 0.006], [0, 0.008, 0.099], "#33505b"); }
  box(head, [0.024, 0.045, 0.024], [0, -0.03, 0.096], "#c99673", { r: 0.008 });
  if (!p.beard) box(head, [0.05, 0.01, 0.008], [0, -0.076, 0.09], "#a8644f", { r: 0.003 });
  head.rotation.set(p.nod || 0, p.turn || 0, p.tilt || 0);
  root.add(head);
  const hands = Array.isArray(p.pose) ? p.pose : POSES[p.pose || "desk"];
  if (!hands) throw new Error(`Unknown pose "${p.pose}". Use one of: ${Object.keys(POSES).join(", ")}`);
  hands.forEach((h, i) => {
    const s = i ? 1 : -1, S = v([s * 0.225, 1.0, 0]), Tt = v(h), A = 0.29, B = 0.28;
    const d = Tt.clone().sub(S); let L = d.length();
    if (L > (A + B) * 0.995) { d.multiplyScalar(((A + B) * 0.995) / L); L = d.length(); Tt.copy(S).add(d); }
    const n = d.clone().normalize(), hint = new T.Vector3(s * 0.55, -1, -0.25);
    hint.addScaledVector(n, -hint.dot(n)).normalize();
    const a = (A * A - B * B + L * L) / (2 * L), E = S.clone().addScaledVector(n, a).addScaledVector(hint, Math.sqrt(Math.max(0, A * A - a * a)));
    limb(root, S, E, 0.095, top);
    limb(root, E, Tt, 0.066, p.bareArms ? SKIN : top, 0.1);
    box(root, [0.075, 0.075, 0.075], Tt.toArray(), SKIN, { r: 0.022 });
    if (p.fingers && i === 1) for (let k = 0; k < p.fingers; k++) box(root, [0.016, 0.075, 0.016], [Tt.x + (k - (p.fingers - 1) / 2) * 0.024, Tt.y + 0.065, Tt.z], SKIN, { r: 0.006 });
    const held = (p.hold || [])[i];
    if (held === "mic") box(root, [0.045, 0.07, 0.045], [Tt.x, Tt.y + 0.065, Tt.z + 0.01], INK, { r: 0.02 });
    if (held === "pencil") box(root, [0.012, 0.15, 0.012], [Tt.x, Tt.y + 0.06, Tt.z + 0.03], "#e0a23c", { rot: [0, 0, -0.7] });
  });
  if (p.standing) for (const s of [-1, 1]) box(root, [0.16, 0.95, 0.18], [s * 0.095, 0.5, 0], pants, { r: 0.04 });
  else for (const s of [-1, 1]) { box(root, [0.15, 0.15, 0.5], [s * 0.1, 0.5, 0.2], pants, { r: 0.05 }); box(root, [0.13, 0.46, 0.14], [s * 0.1, 0.23, 0.42], pants, { r: 0.04 }); }
  root.position.set(...(p.at || [0, 0, 0])); root.rotation.set(p.lean || 0, p.yaw || 0, p.roll || 0);
  g.add(root);
  return lift;
}

// Props. `front` ones stay in front when a 2D block sits behind the presenter.
const PROPS = {
  desk: (g, o) => { const y = o.y || 0.70; box(g, [o.w || 1.9, 0.045, 0.62], [o.x || 0, y, 0.52], o.color || "#7a5a42"); box(g, [o.w || 1.9, y, 0.03], [o.x || 0, y / 2 - 0.01, 0.80], o.color || "#6d503a"); },
  chair: (g, o) => box(g, [0.46, o.h || 0.62, 0.07], [o.x || 0, 0.80, -0.19], o.color || "#a9a69e", { r: 0.05 }),
  "desk-mic": (g, o) => { const x = o.x ?? 0.3; box(g, [0.085, 0.19, 0.085], [x, 0.93, 0.42], INK, { r: 0.035 }); cyl(g, 0.01, 0.14, [x, 0.79, 0.42], "#555"); cyl(g, 0.05, 0.015, [x, 0.73, 0.42], INK); },
  stool: (g) => { box(g, [0.44, 0.06, 0.42], [0, 0.40, 0], "#3f4247"); cyl(g, 0.03, 0.4, [0, 0.2, 0], "#777"); },
  block: (g, o) => box(g, o.size, o.at, o.color || "#8d8a84", { rot: o.rot }),
};

const plank = (n) => Array.from({ length: n }, (_, i) => i);
function shell(g, wall, floor, z = -1.1, ceil) {
  box(g, [9, 6, 0.1], [0, 2.2, z - 0.05], wall, { noShadow: true });
  box(g, [9, 0.1, 9], [0, -0.05, 2], floor, { noShadow: true });
  if (ceil) box(g, [9, 0.1, 5], [0, ceil.y, 0], ceil.color, { noShadow: true });
}
const plant = (g, x, y, z) => { box(g, [0.12, 0.12, 0.12], [x, y + 0.06, z], "#a9674a"); for (const i of plank(5)) box(g, [0.035, 0.22, 0.035], [x + (i - 2) * 0.03, y + 0.2, z], "#6f8f62", { rot: [0, 0, (2 - i) * 0.25] }); };

const ROOMS = {
  studio: (g) => shell(g, "#f4f4f2", "#eeeeec", -2.6),
  "slat-wall": (g) => { shell(g, "#565057", "#4a454b", -0.75); for (const i of plank(34)) box(g, [0.035, 4, 0.05], [-1.36 + i * 0.08, 1.7, -0.72], "#6b646b"); },
  concrete: (g) => { shell(g, "#8b8d88", "#55544f", -1.5, { y: 2.05, color: "#5e564d" }); box(g, [0.1, 4, 3], [0.95, 1.2, -0.4], "#3f4240"); for (const i of plank(10)) box(g, [0.05, 4, 0.05], [0.88, 1.2, -1.4 + i * 0.22], "#565a57"); box(g, [0.9, 1.2, 0.08], [-0.75, 0.9, -1.44], "#a2a49e"); },
  office: (g) => { shell(g, "#d9d6cf", "#9c978e", -1.7, { y: 2.3, color: "#e9e8e4" }); box(g, [0.75, 2.6, 0.3], [-0.78, 0.95, -1.5], "#c2a780"); box(g, [0.012, 2.4, 0.02], [-0.78, 0.95, -1.34], "#8d7654"); box(g, [1.5, 1.75, 0.05], [0.62, 1.15, -1.55], "#66706c"); box(g, [1.5, 0.05, 0.08], [0.62, 2.03, -1.53], "#2e3231"); for (const x of [0.25, 0.8]) box(g, [0.3, 0.03, 0.1], [x, 1.75, -1.5], "#f7f7ef", { glow: 1 }); },
  garage: (g) => { shell(g, "#7f8a83", "#3b403e", -1.6); box(g, [0.1, 5, 4], [-1.15, 1.5, 0], "#69736d", { rot: [0, 0.25, 0] }); box(g, [0.34, 0.42, 0.04], [0.42, 1.62, -1.5], "#b98a4e"); box(g, [0.27, 0.35, 0.05], [0.42, 1.62, -1.49], "#d9cdb8"); box(g, [0.5, 0.03, 0.03], [0.05, 1.95, -1.3], "#ffffff", { glow: 1, rot: [0, 0, 0.5] }); box(g, [0.05, 2.4, 0.05], [-0.75, 1.3, -1.2], "#2e3231"); box(g, [0.5, 0.05, 0.3], [-0.85, 1.25, -1.2], "#2e3231"); },
  loft: (g) => { shell(g, "#6a6d72", "#574f49", -3.2); box(g, [3.1, 1.35, 0.06], [0, 1.5, -3.16], "#16202e"); for (const i of plank(5)) box(g, [0.05, 1.35, 0.08], [-1.55 + i * 0.775, 1.5, -3.12], "#9a9a96"); for (const y of [0.83, 1.12, 2.17]) box(g, [3.15, 0.05, 0.08], [0, y, -3.12], "#9a9a96"); for (const i of plank(26)) box(g, [0.045, 0.05, 0.02], [-1.4 + ((i * 37) % 28) * 0.1, 1.2 + ((i * 53) % 9) * 0.1, -3.12], i % 3 ? "#e8c98a" : "#9fb4cf", { glow: 1 }); box(g, [0.05, 0.3, 0.05], [-1.95, 1.7, -3.05], "#ffc76b", { glow: 1 }); },
  car: (g) => { box(g, [3.4, 0.06, 2.6], [0, 1.66, -0.4], "#a49c8b", { noShadow: true }); box(g, [3.4, 2.6, 0.06], [0, 0.6, -1.75], "#8d8676"); box(g, [1.5, 0.42, 0.05], [0, 1.28, -1.71], "#bcd3e2", { glow: 1 }); box(g, [0.52, 0.78, 0.13], [0, 0.78, -0.2], "#53565b", { r: 0.06 }); box(g, [0.26, 0.17, 0.1], [0, 1.24, -0.2], "#53565b", { r: 0.05 }); for (const s of [-1, 1]) { box(g, [0.06, 0.75, 2.4], [s * 0.72, 0.55, -0.4], "#6c675c"); box(g, [0.05, 0.6, 0.07], [s * 0.72, 1.3, -0.62], "#6c675c", { rot: [0.3, 0, 0] }); box(g, [0.02, 0.62, 2.0], [s * 0.86, 1.26, -0.4], "#c3dae8", { glow: 1 }); } box(g, [0.5, 0.7, 0.12], [-0.45, 0.72, -1.35], "#5e6166", { r: 0.05 }); box(g, [0.5, 0.7, 0.12], [0.45, 0.72, -1.35], "#5e6166", { r: 0.05 }); },
  street: (g) => { box(g, [14, 9, 0.1], [0, 3, -9], "#1b2233", { glow: 1 }); box(g, [14, 0.1, 14], [0, -0.05, -3], "#3b3c42"); box(g, [0.2, 3.4, 4], [-1.0, 1.7, -1.6], "#5b6470"); for (const i of plank(4)) { box(g, [0.06, 1.7, 0.75], [-0.88, 1.35, -3 + i * 0.95], "#dfe9ee", { glow: 1 }); } box(g, [0.5, 0.14, 4], [-0.85, 2.2, -1.6], "#8f2f3c"); [[0.9, 4.2, -7, 1.0], [2.0, 5.6, -7.6, 0.9], [2.9, 3.4, -6.4, 1.1], [0.1, 3.0, -8, 0.8]].forEach(([x, h, z, w], k) => { box(g, [w, h, 0.8], [x, h / 2, z], "#3a4258"); for (const i of plank(22)) box(g, [0.09, 0.11, 0.02], [x - w / 2 + 0.14 + ((i * 7 + k) % 5) * (w - 0.25) / 4.4, 0.6 + ((i * 11) % 13) * h / 14, z + 0.42], "#f0c77a", { glow: 1 }); }); },
  cabin: (g) => { shell(g, "#d5cdbd", "#a4927a", -1.5); const c = ["#8b8175", "#7a7166", "#998e80", "#6d655c"]; for (const r of plank(13)) for (const i of plank(8)) box(g, [0.23, 0.17, 0.1 + ((r * 3 + i) % 3) * 0.02], [-0.15 + i * 0.245 + (r % 2) * 0.11, 0.1 + r * 0.185, -1.4], c[(r * 5 + i * 3) % 4], { r: 0.03 }); box(g, [1.3, 0.09, 0.28], [0.75, 1.32, -1.25], "#4b3526"); for (const x of [0.62, 0.78]) { cyl(g, 0.03, 0.18, [x, 1.46, -1.22], "#eadfc4"); } box(g, [0.62, 0.62, 0.1], [0.75, 0.6, -1.3], "#26211d"); box(g, [0.62, 2.1, 0.08], [-0.72, 1.0, -1.42], "#6b452c"); box(g, [0.4, 0.8, 0.09], [-0.72, 1.35, -1.41], "#b7a66f"); },
  kitchen: (g) => { shell(g, "#cfc7ba", "#a98c69", -2.2, { y: 2.25, color: "#8a5a3a" }); box(g, [1.0, 0.55, 0.05], [-0.7, 1.6, -2.1], "#b9d59c", { glow: 1 }); box(g, [0.05, 0.6, 0.08], [-0.7, 1.6, -2.07], "#f1eee6"); box(g, [1.7, 0.75, 0.5], [-0.75, 0.5, -1.85], "#e3ddd0"); plant(g, -0.62, 0.88, -1.75); box(g, [0.5, 3.4, 0.2], [0.85, 1.4, -1.4], "#d9cbb3"); box(g, [0.05, 2.4, 0.22], [0.58, 1.2, -1.38], "#a9793f"); },
  terrace: (g) => { box(g, [12, 7, 0.1], [0, 2.4, -7], "#cfe0ec", { glow: 1 }); box(g, [12, 0.1, 12], [0, -0.05, -1], "#8c7a66"); [[-2.2, 1.1], [-0.4, 1.35], [1.6, 1.0]].forEach(([x, h]) => box(g, [2.6, h, 0.5], [x, h / 2 + 0.2, -6.3], "#7d93a3")); box(g, [5, 0.05, 0.05], [0, 1.02, -1.4], "#3b3d3f"); for (const i of plank(22)) box(g, [0.018, 1, 0.018], [-1.8 + i * 0.17, 0.5, -1.4], "#3b3d3f"); box(g, [0.3, 4, 0.3], [0.95, 1.5, -1.0], "#d9d0c0"); for (const i of plank(9)) box(g, [0.2, 0.13, 0.16], [-0.62 + (i % 5) * 0.2, 1.95 + ((i * 7) % 4) * 0.1, -2.2], "#6f8f62", { r: 0.05 }); },
  porch: (g) => { box(g, [12, 7, 0.1], [0, 2.4, -7], "#bcd8ea", { glow: 1 }); box(g, [12, 0.1, 12], [0, -0.05, -1], "#8c7a66"); [[-2.4, 1.2], [-0.8, 0.9]].forEach(([x, h]) => box(g, [2.4, h, 0.5], [x, h / 2 + 0.2, -6.3], "#8aa3a8")); for (const i of plank(9)) box(g, [0.19, 4, 0.06], [0.28 + i * 0.2, 1.6, -0.95], i % 2 ? "#c99d63" : "#d3a86d"); for (const i of plank(8)) box(g, [0.18, 0.12, 0.14], [-0.6 + (i % 4) * 0.17, 1.75 + ((i * 5) % 4) * 0.1, -2.2], "#6f8f62", { r: 0.05 }); box(g, [0.06, 4, 0.06], [-0.1, 1.6, -0.95], "#4c4138"); },
  "plain-wall": (g) => { shell(g, "#8a8a55", "#a08a6c", -0.95); box(g, [0.16, 4, 0.12], [0.62, 1.5, -0.88], "#ece6d8"); box(g, [0.6, 4, 0.06], [1.0, 1.5, -0.86], "#d9d2c1"); },
  dining: (g) => { shell(g, "#aeb0ad", "#a98c69", -2.0); box(g, [0.95, 0.75, 0.05], [-0.6, 1.5, -1.9], "#aecb93", { glow: 1 }); box(g, [0.05, 0.8, 0.08], [-0.6, 1.5, -1.87], "#f1eee6"); box(g, [1.2, 0.85, 0.45], [-0.75, 0.45, -1.7], "#5a5f5c"); plant(g, -0.72, 0.9, -1.6); box(g, [0.75, 4, 0.2], [0.85, 1.5, -1.0], "#c3c3bf"); },
  den: (g) => { shell(g, "#383a42", "#2b2c31", -1.4); for (const i of plank(3)) box(g, [1.7, 0.03, 0.2], [0.1, 0.95 + i * 0.28, -1.3], "#5a4636"); for (const i of plank(12)) box(g, [0.05, 0.13 + (i % 3) * 0.03, 0.12], [-0.6 + i * 0.12, 1.05 + (i % 3) * 0.28, -1.28], ["#6a7a91", "#a35b4d", "#c0a56a"][i % 3]); box(g, [0.03, 0.9, 0.03], [-0.55, 1.2, -1.15], "#ff9e6b", { glow: 1 }); box(g, [0.03, 0.9, 0.03], [0.6, 1.2, -1.15], "#7eb6ff", { glow: 1 }); },
  lounge: (g) => { shell(g, "#a9b39c", "#8a7a68", -1.4); box(g, [0.55, 0.75, 0.04], [0.05, 1.7, -1.34], "#efece4"); box(g, [0.34, 0.5, 0.05], [0.05, 1.7, -1.33], "#c7cbb9"); box(g, [0.16, 0.1, 0.16], [-0.55, 1.5, -1.1], "#c7a04b", { r: 0.05 }); box(g, [0.02, 1.4, 0.02], [-0.62, 0.8, -1.1], "#c7a04b"); },
  backdrop: (g) => shell(g, "#b7aea6", "#a69d95", -1.6),
  brick: (g) => { shell(g, "#c9b7a6", "#2f4668", -1.3); const c = ["#b06a4f", "#a45f46", "#bd7a5e", "#c9988a"]; for (const r of plank(26)) for (const i of plank(13)) box(g, [0.2, 0.075, 0.05], [-1.3 + i * 0.213 + (r % 2) * 0.1, 0.35 + r * 0.088, -1.26], c[(r * 7 + i * 5) % 4], { r: 0.008 }); box(g, [1.5, 1.0, 0.05], [0, 1.72, -1.2], "#2d2d2d"); box(g, [1.44, 0.94, 0.055], [0, 1.72, -1.198], "#e9e4d8"); [["#e3b53d", -0.5, 1.95, 0.3], ["#6d9ac4", 0.45, 1.5, -0.4], ["#d9765a", 0.2, 1.95, 0.7], ["#7f8fa8", -0.4, 1.45, -0.2]].forEach(([k, x, y, r]) => box(g, [0.42, 0.13, 0.02], [x, y, -1.165], k, { rot: [0, 0, r] })); for (const y of [0.05, 0.47, 0.9]) box(g, [2.4, 0.045, 0.32], [0, y, -1.05], "#b57f4c"); for (const x of [-1.15, -0.4, 0.4, 1.15]) box(g, [0.045, 0.9, 0.32], [x, 0.46, -1.05], "#a8743f"); for (const i of plank(5)) box(g, [0.05, 0.26, 0.2], [-0.98 + i * 0.06, 0.63, -1.0], ["#4c6a7a", "#c26a4a", "#e2d6bd"][i % 3]); plant(g, 0.62, 0.92, -1.0); box(g, [0.24, 0.1, 0.16], [0.36, 0.97, -1.0], "#26282a", { r: 0.03 }); },
  loungeDark: (g) => { shell(g, "#7b7a79", "#4a4441", -1.4); for (const [x, w] of [[-0.55, 0.62], [0.52, 0.72]]) { box(g, [w, 1.0, 0.04], [x, 1.95, -1.34], "#1f2022"); box(g, [w - 0.06, 0.94, 0.045], [x, 1.95, -1.338], "#c9c7c2"); } box(g, [1.5, 0.42, 0.22], [0.62, 0.82, -1.05], "#5d3d2e", { r: 0.08 }); box(g, [1.5, 0.3, 0.6], [0.62, 0.45, -0.85], "#694636", { r: 0.08 }); for (const i of plank(3)) box(g, [0.46, 0.4, 0.06], [0.14 + i * 0.48, 0.83, -0.93], "#694636", { r: 0.05 }); },
  canvas: (g, o) => { box(g, [12, 12, 0.1], [0, 1.25, -0.16], o.color || "#f3f3f2", { noShadow: true }); },
};

// Things that are the hero of a reel with no presenter.
const OBJECTS = {
  phone: (g, o) => { const r = new T.Group(); box(r, [0.40, 0.86, 0.045], [0, 0, 0], "#15171a", { r: 0.02 }); box(r, [0.372, 0.832, 0.01], [0, 0, 0.022], o.screen || "#ffffff", { r: 0.004 }); r.position.set(...o.at); r.rotation.set(0, o.yaw || 0, 0); r.scale.setScalar(o.scale || 1); g.add(r); },
  rail: (g, o) => { const r = new T.Group(); box(r, [0.92, 0.715, 0.03], [0, 0, 0], "#2a2b2d", { r: 0.006 }); box(r, [0.905, 0.70, 0.012], [0, 0, 0.016], "#efe9e3", { r: 0.003 }); cyl(r, 0.006, 0.88, [0, 0.225, 0.09], "#8b8d90", [0, 0, Math.PI / 2]); [["#2c2e36", -0.30, 0.25, 0.1], ["#6e7248", 0.03, 0.12, 0.2], ["#2c2e36", 0.33, 0.09, 0.2]].forEach(([c, x, w, d]) => { box(r, [0.008, 0.06, 0.008], [x, 0.195, 0.09], "#8b8d90"); box(r, [w * 0.72, 0.27, d * 0.5], [x, 0.03, 0.09], c, { r: 0.02 }); for (const s of [-1, 1]) box(r, [w * 0.2, 0.25, d * 0.4], [x + s * w * 0.44, 0.02, 0.09], c, { r: 0.016, rot: [0, 0, s * 0.1] }); }); r.position.set(...o.at); r.scale.setScalar(o.scale || 1); g.add(r); },
};

const MOODS = {
  day:    { sky: "#ffffff", ground: "#b9b2a8", hemi: 2.1, key: "#fff6e8", keyI: 2.0, from: [-1.6, 3.2, 3.0], bg: "#d9d6cf" },
  studio: { sky: "#ffffff", ground: "#e2e2e2", hemi: 2.7, key: "#ffffff", keyI: 1.5, from: [-1.2, 3.2, 3.4], bg: "#f4f4f2" },
  warm:   { sky: "#ffe9c9", ground: "#a58a69", hemi: 1.7, key: "#ffd59b", keyI: 2.5, from: [2.4, 2.6, 2.6], bg: "#d9c7a8" },
  moody:  { sky: "#cfd9dd", ground: "#4a4e50", hemi: 2.3, key: "#f2f6ff", keyI: 2.7, from: [-2.0, 2.8, 2.2], bg: "#4b4f50" },
  night:  { sky: "#93a4c9", ground: "#2b2f3a", hemi: 2.0, key: "#ffe1b8", keyI: 2.4, from: [-1.8, 2.2, 3.0], bg: "#1b2233" },
};

export function renderScene(s) {
  const scene = new T.Scene(), back = new T.Group(), front = new T.Group(), mood = MOODS[s.mood || "day"];
  if (!mood) throw new Error(`Unknown mood "${s.mood}". Use one of: ${Object.keys(MOODS).join(", ")}`);
  if (!ROOMS[s.room]) throw new Error(`Unknown room "${s.room}". Use one of: ${Object.keys(ROOMS).join(", ")}`);
  scene.add(back, front);
  ROOMS[s.room](back, s.roomOptions || {});
  const people = s.people || (s.presenter ? [s.presenter] : []);
  let lift = 0; for (const p of people) lift = presenter(front, p);
  for (const o of s.objects || []) OBJECTS[o.type](front, o);
  for (const p of s.props || []) {
    if (!PROPS[p.type]) throw new Error(`Unknown prop "${p.type}". Use one of: ${Object.keys(PROPS).join(", ")}`);
    PROPS[p.type](p.type === "chair" || p.back ? back : front, p);
  }
  scene.add(new T.HemisphereLight(mood.sky, mood.ground, mood.hemi));
  const key = new T.DirectionalLight(mood.key, mood.keyI);
  key.position.set(...mood.from); key.target.position.set(0, 0.9, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012;
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.1, far: 14 });
  scene.add(key, key.target);

  const c = s.camera || {}, fov = c.fov || 30, cam = new T.PerspectiveCamera(fov, W / H, 0.05, 60);
  if (c.pos) { cam.position.set(...c.pos); cam.lookAt(new T.Vector3(...c.look)); }
  else {
    // Framing by picture position: head centre (x, y) and head height h in 1080x1920 pixels.
    const at = people[0].at || [0, 0, 0], hc = new T.Vector3(at[0], at[1] + 1.25 + lift, at[2]);
    const lean = people[0].lean || 0, roll = people[0].roll || 0; hc.z += Math.sin(lean) * 1.25; hc.x -= Math.sin(roll) * 1.25;
    const f = 1 / (2 * Math.tan((fov * Math.PI) / 360)), d = (HEAD_H * H * f) / c.head.h, a = c.angle || 0;
    cam.position.set(hc.x + Math.sin(a) * d, hc.y + (c.height || 0), hc.z + Math.cos(a) * d);
    cam.rotation.set(0, a, 0);
    cam.updateMatrixWorld(); const q = hc.clone().project(cam);
    const px = (q.x + 1) / 2 * W, py = (1 - q.y) / 2 * H;
    cam.setViewOffset(W, H, px - c.head.x, py - c.head.y, W, H);   // lens shift: verticals stay straight
  }
  const shot = (roomOn) => {
    back.visible = roomOn; scene.background = roomOn ? new T.Color(mood.bg) : null;
    renderer.setClearColor(0, 0); renderer.render(scene, cam);
    const o = new OffscreenCanvas(W, H); o.getContext("2d").drawImage(renderer.domElement, 0, 0); return o;
  };
  const out = { full: shot(true), cutout: shot(false) };
  scene.traverse((m) => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); key.shadow.map?.dispose();
  return out;
}
