// Smooth scrolling with Lenis, for mouse wheels, trackpads and links to a section.
// Phones keep their own scrolling, which is already smooth. Reduced motion switches it off.
import Lenis from "../vendor/lenis.js";
import { reduced } from "./scroll.js";

const GLIDE = .1; // how quickly the page catches up with the wheel: lower is slower and softer
const LINKS = { duration: 1.1 }; // seconds to travel to a section

let lenis = null;
export const isGliding = () => lenis?.isScrolling === "smooth";

export function goTo(element) {
  if (lenis) lenis.scrollTo(element, LINKS);
  else element.scrollIntoView();
}

// Decides which wheel movements Lenis may handle. Returning false leaves it to the browser.
function allow({ deltaX, deltaY, event }) {
  if (event.type !== "wheel" || event.ctrlKey) return true;
  const open = document.querySelector("dialog[open]");
  if (open) { // the cart or pop-up scrolls, and the page behind it stays still
    const scrolls = event.composedPath().some(node => node instanceof Element && open.contains(node)
      && node.scrollHeight > node.clientHeight + 1 && getComputedStyle(node).overflowY === "auto");
    if (!scrolls && event.cancelable) event.preventDefault();
    return false;
  }
  return Math.abs(deltaX) <= Math.abs(deltaY); // sideways swipes belong to the combos
}

export function mountSmoothScroll() {
  const start = () => {
    lenis?.destroy();
    lenis = reduced.matches ? null : new Lenis({ lerp: GLIDE, anchors: LINKS, autoRaf: true, virtualScroll: allow });
  };
  reduced.addEventListener("change", start);
  // the keyboard always wins: a key press ends the glide, so End, Tab and the arrows move the page straight away
  addEventListener("keydown", () => { if (isGliding()) lenis.reset(); }, { capture: true });
  start();
}
