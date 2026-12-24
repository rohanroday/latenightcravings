// Holds an element in its "wait" position until it is properly on screen, then lets its CSS transition play once.
import { reduced } from "./scroll.js";

export function reveal(element, threshold, watched = element) {
  if (reduced.matches) return;
  element.classList.add("wait");
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    element.classList.remove("wait");
    observer.disconnect();
  }, { threshold }).observe(watched);
}
