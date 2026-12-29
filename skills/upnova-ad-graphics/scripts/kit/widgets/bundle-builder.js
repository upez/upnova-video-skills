// Bundle builder page. State: items (how many are in the bundle).
import { part, esc, money, percentAt, cut, photo, price } from "./common.js";

export const defaults = { title: "Build your bundle", order: [1, 3, 4, 2], state: { items: 1 }, button: "Add bundle to cart", details: "View bundle details", show: 4 };

// numbers a handwritten note can use, such as "{saved} off"
export const facts = (d, s) => { const picked = d.order.slice(0, s.items).map((n) => d.products[n - 1].price), pct = percentAt(d, s.items); return { percent: `${pct}%`, saved: money(d, picked.reduce((a, p) => a + p - cut(p, pct), 0)) }; };

export function render(d, s) {
  const picked = d.order.slice(0, s.items), pct = percentAt(d, s.items), next = d.tiers.find((t) => t.quantity > s.items), slots = Math.max(...d.tiers.map((t) => t.quantity));
  const left = next ? next.quantity - s.items : 0;
  const cards = d.products.slice(0, d.show).map((p, i) => {
    const n = i + 1, on = picked.includes(n);
    return `<div ${part("product-" + n)}><div style="position:relative">${photo(p, "height:193px;border-radius:14px;overflow:hidden")}
      <div ${part("add-" + n)} style="position:absolute;right:12px;bottom:12px;height:${on ? 42 : 36}px;padding:0 ${on ? 15 : 0}px;min-width:36px;box-sizing:border-box;border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.14);display:flex;align-items:center;justify-content:center;gap:24px;font-size:19px">${on ? "<span>−</span><span style='font-size:15px'>1</span><span>+</span>" : "+"}</div></div>
      <div style="font-size:16px;line-height:24px;margin-top:10px">${esc(p.name)}</div><div style="margin-top:4px;line-height:24px">${price(d, p, pct, "price-" + n, 15)}</div></div>`;
  }).join("");
  const message = pct ? `You unlocked <b ${part("deal")} style="margin-left:5px;color:${d.sale}">${pct}% off</b>`
    : `Add ${left === 1 ? "one" : left} more to unlock <b ${part("deal")} style="margin-left:5px;color:${d.sale}">${next?.percent}% off</b>`;
  const row = [...Array(slots)].map((_, i) => {
    const p = d.products[picked[i] - 1], tier = d.tiers.find((t) => t.quantity === i + 1), size = "width:38px;height:38px;border-radius:50%;overflow:hidden";
    // the newest item slides up into its circle
    const slide = p && i === s.items - 1 ? `transform:translateY(${(1 - s.k) * 100}%)` : "";
    return `<div ${part("slot-" + (i + 1))} style="position:relative;padding:8px 0 0 8px"><div style="${size};background:${d.fill};box-shadow:inset 0 0 0 1px ${d.line};display:flex;align-items:center;justify-content:center;font-size:12px;color:${d.sale}">
      ${p ? `<div style="width:38px;height:38px;${slide}">${photo(p, "width:38px;height:38px")}</div>` : tier ? `-${tier.percent}%` : ""}</div>
      ${p && pct ? `<div style="position:absolute;left:0;top:0;width:24px;height:24px;border-radius:50%;background:${d.sale};color:#fff;font-size:8.5px;font-weight:600;display:flex;align-items:center;justify-content:center">-${pct}%</div>` : ""}</div>`;
  }).join("");
  const full = picked.reduce((a, n) => a + d.products[n - 1].price, 0), now = picked.reduce((a, n) => a + cut(d.products[n - 1].price, pct), 0);
  return `<div style="background:${d.fill};padding:40px 60px;text-align:center"><span ${part("title")} style="display:inline-block;font-size:30px;line-height:44px;font-weight:700;letter-spacing:-.03em">${esc(d.title)}</span></div>
    <div ${part("products")} style="display:grid;grid-template-columns:1fr 1fr;gap:28px 12px;padding:16px 16px 30px">${cards}</div>
    <div ${part("tracker")} style="border-top:1px solid ${d.line};box-shadow:0 -4px 12px rgba(0,0,0,.05);padding:20px 16px 28px;text-align:center">
      <div ${part("message")} style="display:inline-block;font-size:14px;line-height:20px">${message}</div>
      <div ${part("slots")} style="display:flex;width:fit-content;gap:4px;margin:12px auto 18px;padding-right:8px">${row}</div>
      <div style="margin-bottom:20px"><span ${part("details")} style="font-size:12px;color:${d.brand};border-bottom:1px solid;padding-bottom:2px">${esc(d.details)}</span></div>
      <div ${part("button")} style="height:48px;border-radius:24px;background:${pct ? d.brand : "#e9eaec"};color:${pct ? "#fff" : "#8b8f94"};display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px;font-weight:600">${esc(d.button)} · ${money(d, now)}${pct ? ` <s style="opacity:.7">${money(d, full)}</s>` : ""}</div></div>`;
}
