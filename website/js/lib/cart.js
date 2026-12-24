// The cart. Knows nothing about the page: components subscribe and redraw themselves.
import { products } from "./products.js";
import { storage } from "./storage.js";

const KEY = "lnc-cart";
const MAX_EACH = 50;
const listeners = new Set();

const clean = saved => Object.fromEntries(
  Object.entries(saved && typeof saved === "object" ? saved : {})
    .filter(([key, qty]) => products[key] && Number.isInteger(qty) && qty > 0)
    .map(([key, qty]) => [key, Math.min(MAX_EACH, qty)]),
);
let items = clean(storage.get(KEY, {}));

export const cart = {
  qty: key => items[key] ?? 0,
  count: () => Object.values(items).reduce((sum, qty) => sum + qty, 0),
  total: () => Object.entries(items).reduce((sum, [key, qty]) => sum + products[key].price * qty, 0),
  lines: () => Object.entries(items).map(([key, qty]) => ({ key, qty, ...products[key], sum: products[key].price * qty })),
  change(key, by) {
    if (!products[key]) return;
    const qty = Math.min(MAX_EACH, (items[key] ?? 0) + by);
    if (qty > 0) items[key] = qty; else delete items[key];
    storage.set(KEY, items);
    listeners.forEach(tell => tell(key, by));
  },
  // also follows changes made in another tab
  reload() {
    items = clean(storage.get(KEY, {}));
    listeners.forEach(tell => tell(null, 0));
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
