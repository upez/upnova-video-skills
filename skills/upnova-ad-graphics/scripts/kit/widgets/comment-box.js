// A comment being typed. Small, and placed over the talking head, so the person never leaves. State: typed (0 to 1).
import { part, esc } from "./common.js";

export const overlay = true;                       // sits on the presenter, not in the graphic's area
export const defaults = { text: "upsell", state: { typed: 0 } };

export function render(d, s) {
  const text = d.text.slice(0, Math.round(d.text.length * s.typedNow)), done = text.length === d.text.length;
  return `<div style="height:70px;border-radius:35px;background:#fff;display:flex;align-items:center;padding:0 12px;box-sizing:border-box">
    <svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="23" fill="#b4b8b1"/><circle cx="23" cy="17" r="8" fill="#fff"/><path d="M9 39a14 14 0 0 1 28 0z" fill="#fff"/></svg>
    <span ${part("text")} style="margin-left:14px;font-size:31px;font-weight:600;letter-spacing:-.03em">${esc(text)}</span><span style="width:2px;height:32px;background:#0c110d;margin-left:3px"></span>
    <svg ${part("send")} style="margin-left:auto" width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${done ? "#C5EEA8" : "#e4e6e2"}"/><path d="M24 35V14M14.5 23L24 13.5L33.5 23" fill="none" stroke="${done ? "#0C110D" : "#fff"}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
}
