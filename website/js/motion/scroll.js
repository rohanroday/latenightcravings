// One scroll listener for the whole page. Scenes are called at most once per frame.
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const clamp = value => Math.min(1, Math.max(0, value));

const scenes = [];
let frame = 0;
const run = () => { frame = 0; scenes.forEach(draw => draw()); };
const ask = () => { frame ||= requestAnimationFrame(run); };

export function onScroll(draw) {
  if (!scenes.length) {
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    addEventListener("load", ask);
    reduced.addEventListener("change", ask);
  }
  scenes.push(draw);
  draw();
}
