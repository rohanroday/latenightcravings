// Starts the page. Each part looks after itself; the order here only matters where noted.
import { mountCombos } from "./components/combos.js";
import { mountMenu } from "./components/menu.js";
import { mountCart } from "./components/cart-drawer.js";
import { listenForSteps } from "./components/stepper.js";
import { mountContact, mountKitchenClock } from "./components/contact.js";
import { mountNumberPopup } from "./components/number-popup.js";
import { mountHero } from "./motion/hero-scene.js";
import { mountSmoothScroll } from "./motion/smooth-scroll.js";
import { mountSplash } from "./motion/splash.js";
import { mountPageScenes } from "./motion/page-scenes.js";

mountSmoothScroll();
mountHero();
mountSplash(); // after the hero has placed the moon
mountKitchenClock();
mountCombos();
mountMenu();
mountCart();
listenForSteps();
mountContact();
mountNumberPopup();
mountPageScenes(); // after the combos and menu exist

// the back button returns to the same place; a reload starts from the top (see the splash in index.html)
const PLACE = "lnc-place", cameBack = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
let place = 0;
try {
  if (cameBack) place = Number(sessionStorage.getItem(PLACE));
  addEventListener("pagehide", () => sessionStorage.setItem(PLACE, scrollY));
} catch { /* storage is blocked: the page opens at the top */ }

// a link such as /#m-rice points at something that has only just been drawn
if (place) scrollTo({ top: place, behavior: "instant" });
else if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
