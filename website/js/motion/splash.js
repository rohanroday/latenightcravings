// Ends the splash: the moon travels from the middle of the screen to its place above Gangtok while the hills rise.
// The page head decides whether it plays (every load and reload, never with reduced motion) and starts it.
const HOLD = 2100, LONGEST = 3800; // ms after the moon appears, and the limit on a slow connection
const TRAVEL = { duration: 1150, easing: "cubic-bezier(.77, 0, .175, 1)" };
const RISE = { duration: 1300, easing: "cubic-bezier(.23, 1, .32, 1)", delay: 180, fill: "backwards" };
const wait = ms => new Promise(done => setTimeout(done, ms));

export function mountSplash() {
  const root = document.documentElement;
  if (!root.classList.contains("splashing")) return;
  const moon = document.getElementById("moon"), halo = document.getElementById("halo"), hills = document.getElementById("hills");
  const early = new AbortController();

  function handOff() {
    if (!root.classList.contains("splashing")) return;
    early.abort();
    const stage = moon.offsetParent.getBoundingClientRect();
    const from = [moon, halo].map(node => {
      const box = node.getBoundingClientRect();
      return `translate3d(${box.x + box.width / 2 - stage.x}px, ${box.y + box.height / 2 - stage.y}px, 0) scale(${box.width / node.offsetWidth})`;
    });
    root.classList.remove("splashing");
    // only the starting point is given, so the moon always lands where hero-scene.js wants it, even mid-scroll
    moon.animate([{ transform: from[0], offset: 0 }], TRAVEL);
    halo.animate([{ transform: from[1], offset: 0 }], TRAVEL);
    hills.animate([{ translate: "0 100%" }, { translate: "0 0" }], RISE);
  }

  // anyone in a hurry can tap, scroll or press a key
  for (const type of ["click", "wheel", "scroll", "touchmove", "keydown"]) addEventListener(type, handOff, { passive: true, signal: early.signal });

  const picture = hills.decode().catch(() => {});
  const shown = Math.max(0, performance.now() - (window.splashLit ?? performance.now()));
  Promise.race([Promise.all([wait(HOLD - shown), picture]), wait(LONGEST - shown)]).then(handOff);
}
