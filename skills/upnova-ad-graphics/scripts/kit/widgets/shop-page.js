// A shop's home page with a deal banner on top. No state: scroll it with the views.
import { part, esc, money, photo, icon } from "./common.js";

export const defaults = { banner: "", rows: 3 };   // empty banner = written from the tiers

export function render(d) {
  const text = d.banner || d.tiers.map((t) => `Buy ${t.quantity}, save ${t.percent}%.`).join(" ");
  const cards = [...Array(d.rows * 2)].map((_, i) => { const p = d.products[(i + (i >> 2)) % d.products.length]; return `<div ${part("product-" + (i + 1))}>${photo(p, "height:193px;border-radius:14px;overflow:hidden")}<div style="font-size:16px;line-height:24px;margin-top:8px">${esc(p.name)}</div><div style="font-size:15px;line-height:22px">${money(d, p.price)}</div></div>`; }).join("");
  return `<div ${part("banner")} style="background:${d.brand};color:#fff;height:62px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;letter-spacing:-.02em"><span ${part("banner-text")}>${esc(text)}</span></div>
    <div style="height:62px;padding:0 18px;display:flex;align-items:center;justify-content:space-between">${icon.menu}<span ${part("logo")} style="font-size:24px;font-weight:700;letter-spacing:-.04em">${esc(d.name)}</span>${icon.bag}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px 12px;padding:4px 16px 30px">${cards}</div>`;
}
