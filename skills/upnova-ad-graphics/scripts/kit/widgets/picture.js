// A real Upnova screen, as a picture. Parts are boxes on it, in the picture's own pixels: { "strategy": [120, 840, 900, 210] }.
// For a finished ad. A picture can't follow a new deal, so use the drawn widgets for everything that may still change.
import { part, esc } from "./common.js";

export const needsImage = true;
export const defaults = { parts: {}, state: {} };

export function render(d) {
  const k = 430 / d.size[0];
  return `<div style="position:relative;height:${d.size[1] * k}px;background:url('${esc(d.image)}') 0 0/100% 100%">${Object.entries(d.parts).map(([n, [x, y, w, h]]) => `<div ${part(n)} style="position:absolute;left:${x * k}px;top:${y * k}px;width:${w * k}px;height:${h * k}px"></div>`).join("")}</div>`;
}
