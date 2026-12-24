import { goTo } from "../motion/smooth-scroll.js";
import { shop } from "../data/shop.js";
import { cart } from "../lib/cart.js";
import { rupees } from "../lib/format.js";
import { orderMessage, whatsappLink } from "../lib/whatsapp.js";
import { storage } from "../lib/storage.js";
import { $, icon } from "./dom.js";
import { setUpDialog } from "./dialog.js";
import { stepper } from "./stepper.js";

const EMPTY = `
  <div class="empty">
    <strong>Nothing here yet</strong>
    <p>Add something from the menu, or just message us and tell us what you're craving.</p>
    <button type="button" class="btn dark" data-to-menu>Look at the menu</button>
  </div>`;

const line = l => `
  <div class="line">
    <div><b>${l.name}</b><small>${rupees(l.price)} each</small></div>
    ${stepper(l.key)}<strong>${rupees(l.sum)}</strong>
  </div>`;

export function mountCart() {
  const drawer = $("cart"), fields = { name: $("cName"), address: $("cAddr"), note: $("cNote") };
  const saved = storage.get("lnc-who", {});
  fields.name.value = saved.name ?? "";
  fields.address.value = saved.address ?? "";

  $("pick").innerHTML = shop.numbers.map(({ id, label }, i) => `
    <label><input type="radio" name="number" value="${id}"${id === saved.number || (!i && !saved.number) ? " checked" : ""}><span>${label}${icon("tick")}</span></label>`).join("");
  if (!drawer.querySelector("[name=number]:checked")) drawer.querySelector("[name=number]").checked = true;
  const number = () => drawer.querySelector("[name=number]:checked").value;

  function drawMessage() {
    const message = orderMessage({ shopName: shop.name, lines: cart.lines(), total: cart.total(), name: fields.name.value, address: fields.address.value, note: fields.note.value });
    $("peek").textContent = message;
    $("send").href = whatsappLink(number(), message);
  }
  function draw(key) {
    const count = cart.count(), full = count > 0, total = rupees(cart.total());
    document.querySelectorAll("[data-count]").forEach(el => { el.textContent = count; });
    $("lines").innerHTML = full ? cart.lines().map(line).join("") : EMPTY;
    $("filled").hidden = $("peekBox").hidden = !full;
    $("total").textContent = total;
    $("sendText").textContent = full ? "Send order on WhatsApp" : "Message us on WhatsApp";
    $("barText").textContent = `${count} ${count === 1 ? "item" : "items"}, ${total}`;
    $("bar").classList.toggle("off", !full);
    if (key) $("live").textContent = `${cart.lines().find(l => l.key === key)?.qty ?? 0} in your order. Food total ${total}.`;
    drawMessage();
  }

  setUpDialog(drawer);
  drawer.addEventListener("input", drawMessage);
  drawer.addEventListener("change", drawMessage);
  document.addEventListener("click", event => {
    if (event.target.closest("[data-open-cart]")) drawer.showModal();
    else if (event.target.closest("[data-to-menu]")) { drawer.close(); goTo($("menu")); }
  });
  $("send").addEventListener("click", () => {
    storage.set("lnc-who", { name: fields.name.value.trim(), address: fields.address.value.trim(), number: number() });
    if (cart.count()) document.dispatchEvent(new Event("order-sent"));
  });
  addEventListener("storage", event => { if (event.key === "lnc-cart") cart.reload(); });
  cart.subscribe(draw);
  draw();
}
