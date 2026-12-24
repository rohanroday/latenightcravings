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

// a link such as /#m-rice points at something that has only just been drawn
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
