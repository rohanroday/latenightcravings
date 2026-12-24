import { shop } from "../data/shop.js";
import { kitchenStatus, timeIn } from "../lib/hours.js";
import { whatsappLink } from "../lib/whatsapp.js";
import { $, icon } from "./dom.js";

export function mountContact() {
  $("nums").innerHTML = shop.numbers.map(({ id, label }) => `
    <div>
      <strong>${label}</strong>
      <a class="btn dark" href="tel:+91${id}" aria-label="Call ${label}">${icon("call")}Call</a>
      <a class="btn dark" href="${whatsappLink(id)}" target="_blank" rel="noopener" aria-label="WhatsApp ${label}">${icon("wa")}WhatsApp</a>
    </div>`).join("");
}

export function mountKitchenClock() {
  const draw = () => { $("clock").textContent = kitchenStatus(shop.hours, ...timeIn(shop.timeZone)); };
  draw();
  setInterval(draw, 30000);
}
