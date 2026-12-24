// The "+" button that turns into "- 1 +". One click handler serves every one of them.
import { cart } from "../lib/cart.js";
import { products } from "../lib/products.js";
import { icon } from "./dom.js";
import { flyToCart } from "../motion/fly-to-cart.js";

export const stepper = key => `
  <div class="step">
    <button type="button" data-dec="${key}" aria-label="One less ${products[key].name}">${icon("minus")}</button>
    <span>${cart.qty(key)}</span>
    <button type="button" data-inc="${key}" aria-label="One more ${products[key].name}">${icon("plus")}</button>
  </div>`;

export const addOrStep = (key, label) => (cart.qty(key)
  ? stepper(key)
  : `<button type="button" class="add" data-inc="${key}" aria-label="Add ${products[key].name}">${label ?? icon("plus")}</button>`);

export function listenForSteps() {
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-inc],[data-dec]");
    if (!button) return;
    const { inc, dec } = button.dataset, key = inc ?? dec;
    const dialog = button.closest("dialog"), from = button.getBoundingClientRect(), isNew = !cart.qty(key);
    cart.change(key, inc ? 1 : -1); // every part of the page redraws here, so the old button is gone

    const root = dialog ?? document.querySelector("main");
    const same = root.querySelector(`[data-${inc ? "inc" : "dec"}="${key}"]`) ?? root.querySelector(`[data-inc="${key}"]`) ?? dialog?.querySelector("[data-close-dialog]");
    same?.focus({ preventScroll: true });
    if (inc && isNew) root.querySelectorAll(`[data-dec="${key}"]`).forEach(b => b.parentElement.classList.add("pop"));
    // keyboard users press this repeatedly, so only pointer taps get the flying egg
    if (inc && !dialog && event.detail > 0) flyToCart(from);
  });
}
