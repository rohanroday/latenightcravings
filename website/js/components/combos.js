import { combos } from "../data/menu.js";
import { cart } from "../lib/cart.js";
import { comboKey } from "../lib/products.js";
import { rupees } from "../lib/format.js";
import { $ } from "./dom.js";
import { addOrStep } from "./stepper.js";

const TILT = [-2, 1.4, -1, 2, -1.6];

const card = (combo, i) => {
  const ratio = combo.width / combo.height;
  const width = `clamp(${Math.round(360 * ratio)}px, ${(33 * ratio).toFixed(1)}vw, ${Math.round(440 * ratio)}px)`;
  const options = combo.options && `
    <div class="opts" role="radiogroup" aria-label="${combo.name} choice">
      ${combo.options.map((option, j) => `<label><input type="radio" name="o-${combo.id}" value="${option}"${j ? "" : " checked"}><span>${option}</span></label>`).join("")}
    </div>`;
  return `
  <article class="combo" style="--i:${i};--tilt:${TILT[i % TILT.length]}deg;--w:${width}">
    <img src="images/combos/${combo.image}" width="${combo.width}" height="${combo.height}" alt="${combo.name} poster" loading="lazy">
    <h3>${combo.name}</h3>
    <p>${combo.contents}</p>
    ${options ?? ""}
    <div class="buy"><span class="price">${rupees(combo.price)}</span><div class="slot" data-combo="${combo.id}"></div></div>
  </article>`;
};

export function mountCombos() {
  const rail = $("rail");
  rail.innerHTML = combos.map(card).join("");
  const draw = () => rail.querySelectorAll("[data-combo]").forEach(slot => {
    const id = slot.dataset.combo, choice = rail.querySelector(`input[name="o-${id}"]:checked`);
    slot.innerHTML = addOrStep(comboKey(id, choice?.value), "Add");
  });
  rail.addEventListener("change", draw);
  cart.subscribe(draw);
  draw();
}
