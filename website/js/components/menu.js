import { combos, menu } from "../data/menu.js";
import { cart } from "../lib/cart.js";
import { dishKey } from "../lib/products.js";
import { rupees } from "../lib/format.js";
import { $ } from "./dom.js";
import { addOrStep } from "./stepper.js";

const dish = ({ name, price, note }) => `
  <li>
    <span class="n">${name}${note ? ` <em>${note}</em>` : ""}</span><i class="dots"></i>
    <span class="price">${rupees(price)}</span><div class="slot" data-dish="${dishKey(name)}"></div>
  </li>`;

const section = s => `
  <section class="cat cat-${s.id}" id="m-${s.id}" aria-labelledby="h-${s.id}">
    <div class="cat-top">
      <img class="dish" src="images/menu/${s.id}.webp" width="${s.width}" height="${s.height}" alt="" loading="lazy">
      <h3 id="h-${s.id}"><span>${s.name}</span></h3>
    </div>
    <ul>${s.items.map(dish).join("")}</ul>
  </section>`;

const backCover = () => `
  <div class="back">
    <p class="hand">Can't decide?</p>
    <h3>Get a combo</h3>
    <ul>${combos.map(c => `<li><span class="n">${c.name}</span><i class="dots"></i><span class="price">${rupees(c.price)}</span></li>`).join("")}</ul>
    <a class="btn primary" href="#combos">See the combos</a>
  </div>`;

export function mountMenu() {
  const leaflet = $("leaflet"), jump = $("jump");
  leaflet.innerHTML = [1, 2, 3].map(panel => `
    <div class="fold fold-${panel}"><i class="shade"></i>
      ${menu.filter(s => s.panel === panel).map(section).join("")}${panel === 3 ? backCover() : ""}
    </div>`).join("");
  jump.innerHTML = menu.map(s => `<a href="#m-${s.id}">${s.name}</a>`).join("");

  const draw = () => leaflet.querySelectorAll("[data-dish]").forEach(slot => { slot.innerHTML = addOrStep(slot.dataset.dish); });
  cart.subscribe(draw);
  draw();
  followScroll(leaflet, jump);
}

// phones: the section being read is highlighted in the sticky row of links
function followScroll(leaflet, jump) {
  const spy = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    const link = jump.querySelector(`[href="#${target.id}"]`);
    if (!isIntersecting) return link.removeAttribute("aria-current");
    link.setAttribute("aria-current", "true");
    jump.scrollTo({ left: link.offsetLeft - (jump.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }), { rootMargin: "-35% 0px -64% 0px" });
  leaflet.querySelectorAll(".cat").forEach(cat => spy.observe(cat));
}
