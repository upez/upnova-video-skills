// 3D block scene: a plain faceless block figure and, where the pose needs it, a table.
// Deliberately generic: one grey for the figure, no face, hair, clothes or gender, and no room behind.
// Anything more gets copied by video models. Text and cards live in overlay.js, on their own layer.
import * as T from "./vendor/three.bundle.js";

export const W = 1080, H = 1920;
const HEAD_H = 0.25;            // block head height in metres
const FIGURE = "#b3b8be", PROP = "#8f959c", BACKDROP = "#f1f2f3";

const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, ...o });

function box(g, [w, h, d], [x, y, z], color, o = {}) {
  const r = Math.min(o.r ?? 0.012, w / 2.01, h / 2.01, d / 2.01);
  const m = new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 3, r), mat(color));
  m.position.set(x, y, z);
  if (o.rot) m.rotation.set(...o.rot);
  m.castShadow = m.receiveShadow = true;
  g.add(m); return m;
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
  "chin-right":   [[-0.24, 0.80, 0.30], [0.03, 1.06, 0.24]],
  "chin-left":    [[-0.03, 1.06, 0.24], [0.22, 0.80, 0.30]],
  "chin-open":    [[-0.03, 1.06, 0.24], [0.27, 0.92, 0.32]],
  "selfie-right":[[-0.20, 0.70, 0.22], [0.36, 1.12, 0.62]],
  "selfie-left": [[-0.36, 1.12, 0.62], [0.20, 0.70, 0.22]],
  "hand-up":     [[-0.05, 1.03, 0.25], [0.27, 1.05, 0.28]],
  "point-up":    [[-0.22, 1.08, 0.28], [0.17, 0.765, 0.36]],
};

function presenter(g, p = {}) {
  const lift = p.standing ? 0.42 : 0, v = (a) => new T.Vector3(a[0], a[1] + lift, a[2]);
  const root = new T.Group();
  box(root, [0.40, 0.50, 0.21], [0, 0.80 + lift, 0], FIGURE, { r: 0.055 });
  box(root, [0.105, 0.12, 0.105], [0, 1.09 + lift, 0.005], FIGURE, { r: 0.03 });
  const head = new T.Group(); head.position.set(0, 1.25 + lift, 0.015);
  box(head, [0.18, HEAD_H, 0.2], [0, 0, 0], FIGURE, { r: 0.05 });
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
    limb(root, S, E, 0.095, FIGURE);
    limb(root, E, Tt, 0.066, FIGURE, 0.1);
    box(root, [0.075, 0.075, 0.075], Tt.toArray(), FIGURE, { r: 0.022 });
  });
  if (p.standing) for (const s of [-1, 1]) box(root, [0.16, 0.95, 0.18], [s * 0.095, 0.5, 0], FIGURE, { r: 0.04 });
  else for (const s of [-1, 1]) { box(root, [0.15, 0.15, 0.5], [s * 0.1, 0.5, 0.2], FIGURE, { r: 0.05 }); box(root, [0.13, 0.46, 0.14], [s * 0.1, 0.23, 0.42], FIGURE, { r: 0.04 }); }
  root.position.set(...(p.at || [0, 0, 0])); root.rotation.set(p.lean || 0, p.yaw || 0, p.roll || 0);
  g.add(root);
  return lift;
}

// Only what the pose needs.
const PROPS = {
  desk: (g, o) => { const y = o.y || 0.70; box(g, [1.9, 0.045, 0.62], [o.x || 0, y, 0.52], PROP); box(g, [1.9, y, 0.03], [o.x || 0, y / 2 - 0.01, 0.80], PROP); },
  block: (g, o) => box(g, o.size, o.at, PROP, { rot: o.rot }),
};

// Things that are the hero of a reel with no presenter.
const OBJECTS = {
  phone: (g, o) => { const r = new T.Group(); box(r, [0.40, 0.86, 0.045], [0, 0, 0], PROP, { r: 0.02 }); box(r, [0.372, 0.832, 0.01], [0, 0, 0.022], "#ffffff", { r: 0.004 }); r.position.set(...o.at); r.scale.setScalar(o.scale || 1); g.add(r); },
  display: (g, o) => { const r = new T.Group(); box(r, [0.92, 0.715, 0.03], [0, 0, 0], PROP, { r: 0.012 }); box(r, [0.895, 0.69, 0.012], [0, 0, 0.016], "#ffffff", { r: 0.004 }); for (const x of [-0.28, 0, 0.28]) box(r, [0.2, 0.3, 0.1], [x, 0.05, 0.08], FIGURE, { r: 0.03 }); r.position.set(...o.at); r.scale.setScalar(o.scale || 1); g.add(r); },
};

export function renderScene(s) {
  const scene = new T.Scene(), front = new T.Group(); scene.add(front);
  const people = s.people || (s.presenter ? [s.presenter] : []);
  let lift = 0; for (const p of people) lift = presenter(front, p);
  for (const o of s.objects || []) OBJECTS[o.type](front, o);
  for (const p of s.props || []) {
    if (!PROPS[p.type]) throw new Error(`Unknown prop "${p.type}". Use one of: ${Object.keys(PROPS).join(", ")}`);
    PROPS[p.type](front, p);
  }
  scene.add(new T.HemisphereLight("#ffffff", "#c4c8cc", 2.2));
  const key = new T.DirectionalLight("#ffffff", 1.8);
  key.position.set(-1.6, 3.2, 3.2); key.target.position.set(0, 0.9, 0); key.castShadow = true;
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
  const shot = (backdrop) => {
    scene.background = backdrop ? new T.Color(BACKDROP) : null;
    renderer.setClearColor(0, 0); renderer.render(scene, cam);
    const o = new OffscreenCanvas(W, H); o.getContext("2d").drawImage(renderer.domElement, 0, 0); return o;
  };
  const out = { full: shot(true), cutout: shot(false) };
  scene.traverse((m) => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); key.shadow.map?.dispose();
  return out;
}
