// Shared by every widget. A widget is one function: (data, state) => HTML, 430 pixels wide.
// Mark anything that may be circled or zoomed to with part("name").
export const part = (name) => `data-part="${name}"`;
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Everything about the shop lives here, so one change shows up in every widget.
export const SHOP = {
  name: "your store", currency: "USD", locale: "en-US",
  brand: "#2f6f5e", sale: "#2f6f5e", ink: "#1a1a1a", soft: "#5c5c5c", line: "#e7e8ea", fill: "#f4f4f5",
  products: [
    { name: "Product one", price: 30, shape: "candle", color: "#e3ddd2" }, { name: "Product two", price: 30, shape: "mug", color: "#d6e0dc" },
    { name: "Product three", price: 30, shape: "bottle", color: "#dcdce6" }, { name: "Product four", price: 30, shape: "box", color: "#e6dcd8" },
  ],
  tiers: [{ quantity: 2, percent: 10 }, { quantity: 3, percent: 15 }],
};

export const money = (d, n) => new Intl.NumberFormat(d.locale, { style: "currency", currency: d.currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
export const percentAt = (d, count) => [...d.tiers].sort((a, b) => b.quantity - a.quantity).find((t) => count >= t.quantity)?.percent || 0;
export const cut = (price, percent) => Math.round(price * (100 - percent)) / 100;

// Simple flat placeholders. Give a product "image": "photo.jpg" to use a real photo instead.
const SHAPES = {
  candle: '<rect x="34" y="42" width="32" height="38" rx="5"/><rect x="48.5" y="32" width="3" height="10"/><path d="M50 18c5 6 6 9 0 14c-6-5-5-8 0-14z"/>',
  mug: '<rect x="28" y="36" width="36" height="40" rx="6"/><path d="M64 44h6a9 9 0 0 1 0 22h-6" fill="none" stroke="#fff" stroke-width="5"/>',
  bottle: '<rect x="36" y="38" width="28" height="44" rx="7"/><rect x="43" y="20" width="14" height="20" rx="3"/>',
  box: '<rect x="26" y="40" width="48" height="38" rx="4"/><rect x="22" y="32" width="56" height="11" rx="3"/>',
  shirt: '<path d="M36 26l-18 12l7 13l8-4v33h34v-33l8 4l7-13l-18-12c-4 7-24 7-28 0z"/>',
};
export const photo = (p, style = "") => p.image
  ? `<div style="background:url('${esc(p.image)}') center/cover;${style}"></div>`
  : `<div style="background:${p.color || "#dfe2e6"};${style}"><svg viewBox="0 0 100 100" width="100%" height="100%" fill="#fff" fill-opacity=".92">${SHAPES[p.shape] || SHAPES.box}</svg></div>`;

// New price, then the old one crossed out. Without a discount, just the price.
export const price = (d, p, percent, name, size = 17) => percent
  ? `<span ${part(name)} style="font-size:${size}px;color:${d.sale};font-weight:600">${money(d, cut(p.price, percent))}</span> <s ${part("old-" + name)} style="font-size:${size}px;color:#9a9a9a;margin-left:6px">${money(d, p.price)}</s>`
  : `<span ${part(name)} style="font-size:${size}px">${money(d, p.price)}</span>`;

export const icon = {
  bag: '<svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2.5 7h15l1 13.5h-17z"/><path d="M6.5 9V5.5a3.5 3.5 0 0 1 7 0V9"/></svg>',
  menu: '<svg width="24" height="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 2h22M1 9h22M1 16h22"/></svg>',
  close: '<svg width="16" height="16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 2l12 12M14 2L2 14"/></svg>',
};
