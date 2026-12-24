// Everything that moves below the hero.
import { clamp, onScroll, reduced } from "./scroll.js";
import { reveal } from "./reveal.js";

const $ = id => document.getElementById(id);

export function mountPageScenes() {
  headerFillsIn();
  leafletUnfolds();
  sentenceLightsUp();
  footerMoonRises();
  reveal($("rail"), .15);
  reveal($("card"), .45);
  document.querySelectorAll(".dish").forEach(dish => reveal(dish, .3, dish.parentElement));
}

function headerFillsIn() {
  const header = $("top"), hero = $("hero");
  onScroll(() => header.classList.toggle("solid", scrollY > hero.offsetHeight - innerHeight - 40));
}

// Desktop: the two side folds open flat as the menu scrolls in, like a real leaflet.
function leafletUnfolds() {
  const leaflet = $("leaflet"), [left, , right] = leaflet.children, wide = matchMedia("(min-width: 1000px)");
  const shades = [left, right].map(fold => fold.querySelector(".shade"));
  let last = -1;
  onScroll(() => {
    const progress = reduced.matches || !wide.matches ? 1 : clamp((innerHeight * .92 - leaflet.getBoundingClientRect().top) / (innerHeight * .6));
    if (progress === last) return;
    last = progress;
    const shut = 1 - progress * (1.35 - .35 * progress), flat = progress === 1;
    left.style.transform = flat ? "" : `rotateY(${shut * 78}deg)`;
    right.style.transform = flat ? "" : `rotateY(${shut * -78}deg)`;
    shades.forEach(shade => { shade.style.opacity = shut * .6; });
  });
}

// "Pick your food. Choose a number..." lights up word by word.
function sentenceLightsUp() {
  const line = $("how");
  line.innerHTML = line.textContent.trim().split(/\s+/).map(word => `<span${word.startsWith("WhatsApp") ? ' class="wa"' : ""}>${word}</span>`).join(" ");
  const words = [...line.children];
  onScroll(() => {
    const box = line.getBoundingClientRect();
    const progress = reduced.matches ? 1 : (innerHeight * .88 - box.top) / (box.height + innerHeight * .28);
    words.forEach((word, i) => word.classList.toggle("on", progress > i / words.length));
  });
}

function footerMoonRises() {
  const sky = $("footSky"), moon = $("footMoon");
  onScroll(() => {
    const box = sky.getBoundingClientRect();
    if (reduced.matches) { moon.style.transform = ""; return; }
    if (box.top < innerHeight) moon.style.transform = `translateY(${(1 - clamp((innerHeight - box.top) / box.height)) * 90}%)`;
  });
}
