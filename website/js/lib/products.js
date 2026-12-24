// One flat list of everything that can go in the cart: key -> { name, price }.
import { combos, menu } from "../data/menu.js";

export const comboKey = (id, option) => (option ? `${id}:${option}` : id);
export const dishKey = name => `m:${name}`;

export const products = {};
for (const combo of combos) {
  for (const option of combo.options ?? [null]) {
    products[comboKey(combo.id, option)] = { name: option ? `${combo.name} (${option})` : combo.name, price: combo.price };
  }
}
for (const section of menu) {
  for (const { name, price } of section.items) products[dishKey(name)] = { name, price };
}
