// Run from the project folder: node --test
import test from "node:test";
import assert from "node:assert/strict";
import { parseMobile, prettyMobile } from "../website/js/lib/phone.js";
import { kitchenStatus } from "../website/js/lib/hours.js";
import { orderMessage, whatsappLink } from "../website/js/lib/whatsapp.js";
import { products } from "../website/js/lib/products.js";
import { cart } from "../website/js/lib/cart.js";

test("phone numbers", () => {
  for (const ok of ["9832012345", "+91 98320 12345", "09832012345", "91-9832012345"]) assert.equal(parseMobile(ok), "9832012345");
  for (const bad of ["", "12345", "5832012345", "98320123456", "abc"]) assert.equal(parseMobile(bad), null);
  assert.equal(prettyMobile("9832012345"), "+91 98320 12345");
});

test("kitchen hours cross midnight", () => {
  const hours = { open: 12, close: 4 }, at = (h, m) => kitchenStatus(hours, h, m);
  assert.equal(at(11, 59), "Kitchen opens at 12 PM.");
  assert.equal(at(12, 0), "Kitchen's open now.");
  assert.equal(at(23, 30), "Open now. 4 h 30 min left tonight.");
  assert.equal(at(0, 0), "Open now. 4 h 0 min left tonight.");
  assert.equal(at(3, 0), "Open now. Last 60 minutes!");
  assert.equal(at(3, 59), "Open now. Last minute!");
  assert.equal(at(4, 0), "Kitchen opens at 12 PM.");
});

test("menu has 28 dishes and 7 combo choices, all priced", () => {
  const keys = Object.keys(products);
  assert.equal(keys.filter(k => k.startsWith("m:")).length, 28);
  assert.equal(keys.length, 35);
  for (const p of Object.values(products)) assert.ok(p.price > 0);
});

test("cart adds, caps, removes and ignores unknown items", () => {
  cart.change("m:Cheese ramen", 1); cart.change("m:Cheese ramen", 1); cart.change("mini:Fried rice", 1); cart.change("m:Pizza", 1);
  assert.equal(cart.count(), 3); assert.equal(cart.total(), 1099);
  cart.change("m:Cheese ramen", 100); assert.equal(cart.qty("m:Cheese ramen"), 50);
  cart.change("m:Cheese ramen", -50); assert.equal(cart.qty("m:Cheese ramen"), 0);
  cart.change("m:Cheese ramen", -1); assert.equal(cart.count(), 1);
});

test("WhatsApp message", () => {
  const text = orderMessage({ shopName: "Late Night Cravings", lines: cart.lines(), total: cart.total(), name: " Asha ", note: "No onion & extra spicy" });
  assert.equal(text, "Hi Late Night Cravings! I'd like to order:\n\n1 x Mini Combo (Fried rice) - ₹499\n\nFood total: ₹499\n\nName: Asha\nAddress: I'll share it here\nNote: No onion & extra spicy\n\nPlease confirm the delivery charge and time.");
  const link = whatsappLink("6296894831", text);
  assert.ok(link.startsWith("https://wa.me/916296894831?text="));
  assert.equal(new URL(link).searchParams.get("text"), text);
});
