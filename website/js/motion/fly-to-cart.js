// A small egg hops from the "+" to the cart, so it is clear where the dish went.
import { reduced } from "./scroll.js";

export function flyToCart(from) {
  if (reduced.matches || !from.width) return;
  const target = innerWidth > 860 ? document.querySelector(".cart-btn") : document.getElementById("bar");
  const to = target.getBoundingClientRect(), egg = document.createElement("i");
  const start = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
  const end = innerWidth > 860 ? { x: to.left + to.width / 2, y: to.top + to.height / 2 } : { x: innerWidth / 2, y: innerHeight - 40 };
  const x = end.x - start.x, y = end.y - start.y;
  egg.className = "fly";
  egg.style.left = `${start.x}px`; egg.style.top = `${start.y}px`;
  document.body.append(egg);
  egg.animate([
    { transform: "translate(0, 0) scale(1)" },
    { transform: `translate(${x * .45}px, ${y * .5 - 90}px) scale(1.15)`, offset: .45 },
    { transform: `translate(${x}px, ${y}px) scale(.4)` },
  ], { duration: 480, easing: "cubic-bezier(.45, 0, .55, 1)" }).onfinish = () => egg.remove();
  document.querySelectorAll("[data-count]").forEach(count => count.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], { duration: 260, delay: 400, easing: "ease-out" }));
}
