// Cross-sell row, on its own or inside the cart. State: items (already in the cart).
// The price shown is what the customer pays after adding one more.
import { part, esc, money, percentAt, cut, photo, price } from "./common.js";

export const defaults = { headline: "Complete your bundle", offers: [2, 3, 4], add: "Add", state: { items: 1 } };

// numbers a handwritten note can use: the discount, and what it saves on the first offer
export const facts = (d, s) => { const pct = percentAt(d, s.items + 1), p = d.products[d.offers[0] - 1].price; return { percent: `${pct}%`, saved: money(d, p - cut(p, pct)) }; };

export function render(d, s) {
  const pct = percentAt(d, s.items + 1), tier = d.tiers.find((t) => t.percent === pct);
  return `<div style="padding:20px 0 24px;overflow:hidden"><div ${part("headline")} style="display:inline-block;font-size:15px;font-weight:600;margin:0 16px 12px">${esc(d.headline)}</div>
    <div style="display:flex;gap:12px;padding-left:16px">${d.offers.map((n, i) => {
    const p = d.products[n - 1], k = i + 1;
    return `<div ${part("offer-" + k)} style="flex:0 0 182px"><div style="position:relative">${photo(p, "height:182px;border-radius:12px;overflow:hidden")}
      ${tier ? `<div ${part("offer-tag-" + k)} style="position:absolute;left:8px;top:8px;background:#fff;border-radius:20px;padding:4px 9px;font-size:12px;color:${d.sale}">Buy ${tier.quantity}, save ${pct}%</div>` : ""}</div>
      <div style="font-size:15px;line-height:22px;margin-top:10px">${esc(p.name)}</div><div style="line-height:24px;margin:6px 0 14px">${price(d, p, pct, "offer-price-" + k, 15)}</div>
      <div ${part("offer-add-" + k)} style="height:38px;border:1.5px solid ${d.brand};border-radius:19px;color:${d.brand};font-size:14px;font-weight:600;display:flex;align-items:center;justify-content:center">${esc(d.add)}</div></div>`;
  }).join("")}</div></div>`;
}
