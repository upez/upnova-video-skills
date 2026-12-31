// The upsell report made for one brand: who it is for, the strategy, then the offers. No state, scroll it.
import { part, esc, photo } from "./common.js";

const GREEN = "#4b762d";
export const defaults = { label: "Store report", brief: "Shop everyday essentials, made to be used together.", goal: "Goal & strategy", strategy: "Get every order from one item to two, without a store-wide sale.", offers: ["Bundle builder", "Deal inside the cart", "Discounted cross-sell"], state: {} };

export function render(d) {
  const tag = (s) => `<div style="font:500 11px/18px ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:${GREEN}">[ ${esc(s)} ]</div>`;
  const best = d.tiers.at(-1);
  return `<div style="background:#fbfbfb;padding:20px 20px 30px">
    <div ${part("hero")} style="display:grid;grid-template-columns:repeat(4,1fr);height:200px;border-radius:16px;overflow:hidden">${d.products.slice(0, 4).map((p) => photo(p, "height:200px")).join("")}</div>
    <div style="margin-top:24px">${tag(d.label)}<span ${part("brand")} style="display:inline-block;font-size:46px;line-height:58px;font-weight:700;letter-spacing:-.04em">${esc(d.name)}</span></div>
    <div ${part("brief")} style="font-size:14px;line-height:21px;color:${d.soft};margin-top:6px">${esc(d.brief)}</div>
    <div ${part("goal")} style="margin-top:28px;padding:22px 20px 24px;border-radius:22px;background:#fff;box-shadow:inset 0 0 0 1px ${d.line}">${tag(d.goal)}
      <div ${part("strategy")} style="font-size:25px;line-height:31px;font-weight:600;letter-spacing:-.03em;margin-top:8px;width:fit-content">${esc(d.strategy)}</div></div>
    <div ${part("offers")} style="margin-top:28px">${tag("Offers")}${d.offers.map((o, i) => `<div ${part("offer-" + (i + 1))} style="display:flex;justify-content:space-between;margin-top:10px;padding:16px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1px ${d.line};font-size:16px;font-weight:600"><span>${esc(o)}</span><span style="color:${GREEN}">${best.percent}% off</span></div>`).join("")}</div></div>`;
}
