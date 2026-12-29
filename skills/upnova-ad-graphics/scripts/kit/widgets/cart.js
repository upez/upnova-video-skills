// Cart with the deal bar on top and the cross-sell row below. State: items (how many are in the cart).
import { part, esc, money, percentAt, cut, photo, price, icon } from "./common.js";
import * as crossSell from "./cross-sell.js";

export const defaults = { heading: "Your cart", deal: "Bundle deal", order: [1, 2, 3, 4], checkout: "Checkout", ...crossSell.defaults, state: { items: 1 } };

export const facts = crossSell.facts;

function bar(d, s) {
  let from = 0; const next = d.tiers.find((t) => t.quantity > s.items);
  return d.tiers.map((t, i) => {
    const span = t.quantity - from, fill = Math.min(1, Math.max(0, (s.itemsNow - from) / span)), left = t.quantity - s.items; from = t.quantity;
    // the segment being filled is wider, so its message fits
    const wide = t === next || (!next && i === d.tiers.length - 1) ? 2 : 1, done = left <= 0;
    return `<div ${part("tier-" + (i + 1))} style="flex:${wide};position:relative;height:28px;border-radius:7px;background:#e6e7e9;overflow:hidden"><div style="position:absolute;inset:0;width:${fill * (done ? 100 : 66)}%;background:${d.brand};border-radius:7px 0 0 7px"></div>
      <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:${wide === 2 && !done ? "flex-end" : "center"};padding:0 8px;font-size:12px;color:${done ? "#fff" : d.ink}"><span ${part(t === next ? "next-tier" : "tier-text-" + (i + 1))}>${done ? `${t.percent}% off unlocked` : t === next ? `${left} more for ${t.percent}% off` : `${t.quantity} for ${t.percent}%`}</span></div></div>`;
  }).join('<div style="width:4px"></div>');
}

export function render(d, s) {
  const pct = percentAt(d, s.items), lines = d.order.slice(0, s.items).map((n) => d.products[n - 1]), total = lines.reduce((a, p) => a + cut(p.price, pct), 0);
  return `<div ${part("header")} style="margin:0 16px;height:56px;display:flex;align-items:center;border-bottom:1px solid ${d.line};font-size:16px"><span style="color:${d.ink};display:flex">${icon.bag}</span><span style="margin:0 10px">${esc(d.heading)}</span><span ${part("count")} style="min-width:20px;height:20px;border-radius:10px;background:${d.fill};font-size:12px;display:flex;align-items:center;justify-content:center">${s.items}</span><span style="margin-left:auto">${icon.close}</span></div>
    <div ${part("deal")} style="margin:18px 16px 22px"><div style="font-size:14px;font-weight:700;margin-bottom:8px"><span ${part("deal-title")}>${esc(d.deal)}</span></div><div ${part("deal-bar")} style="display:flex">${bar(d, s)}</div></div>
    ${lines.map((p, i) => `<div ${part("item-" + (i + 1))} style="display:flex;gap:14px;margin:0 16px 16px">${photo(p, "width:98px;height:98px;border-radius:10px;overflow:hidden;flex:none")}<div style="flex:1"><div style="font-size:15px;line-height:24px">${esc(p.name)}</div><div style="margin-top:8px">${price(d, p, pct, "item-price-" + (i + 1), 15)}</div></div><div style="width:34px;height:34px;border:1.5px solid ${d.ink};border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:14px">1</div></div>`).join("")}
    ${d.crossSell === false ? "" : `<div ${part("cross-sell")} style="border-top:1px solid ${d.line};margin-top:22px">${crossSell.render({ ...d, offers: d.offers.filter((n) => !d.order.slice(0, s.items).includes(n)) }, s)}</div>`}
    <div style="border-top:1px solid ${d.line};padding:16px"><div ${part("checkout")} style="height:50px;border-radius:25px;background:${d.brand};color:#fff;font-size:15px;font-weight:600;display:flex;align-items:center;justify-content:center">${esc(d.checkout)} · ${money(d, total)}</div></div>`;
}
