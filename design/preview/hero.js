// Main animation: the moon sinks over Gangtok and lands in a ramen bowl as the yolk. Driven by scroll, both ways.
(() => {
  const $ = id => document.getElementById(id);
  const hero = $("hero"), moon = $("moon"), bowl = $("bowl"), hills = $("hills"), halo = $("halo"), craters = $("craters"),
    sticks = $("sticks"), noodles = $("noodles"), steam = $("steam"), A = $("copyA"), B = $("copyB"), M = $("copyMid"), stars = $("stars");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3), mix = (a, b, t) => a + (b - a) * t;
  // Measured on the bowl picture, which is 1392 x 1110
  const BW = 1392, YOLK = { x: 325, y: 451, r: 103, squash: .885 };
  let g, cur = -1, target = 0, raf = 0;

  function layout() {
    const w = hero.clientWidth, h = hero.querySelector(".stage").clientHeight, small = w <= 860;
    const hh = small ? h * .66 : Math.max(h * .98, w / 1.7917), hw = hh * 1.7917;
    hills.style.width = hw + "px"; hills.style.height = hh + "px";
    const bw = small ? Math.min(w * 1.16, h * .72) : Math.min(w * .62, h * 1.08);
    bowl.style.width = bw + "px";
    const u = bw / BW, bx = small ? w * .5 - bw * .5 : w * .57 - bw * .5, by = small ? h * .53 : h * .47;
    g = { w, h, hx: -(hw - w) * (small ? .72 : .8), hy: h - hh, hh, bx, by, bw, u,
      m0: small ? { x: w * .76, y: h * .185, r: Math.min(w * .145, h * .068) } : { x: w * .6, y: h * .29, r: Math.min(w * .078, h * .135) },
      m1: { x: bx + YOLK.x * u, y: by + YOLK.y * u, r: YOLK.r * u } };
    drawStars(w, h); render(cur < 0 ? target : cur);
  }
  function drawStars(w, h) {
    const d = Math.min(devicePixelRatio || 1, 2), c = stars.getContext("2d"); stars.width = w * d; stars.height = h * d; c.scale(d, d);
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    c.fillStyle = "#FFE9C9";
    for (let i = 0; i < 90; i++) { c.globalAlpha = .15 + rnd() * .55; c.beginPath(); c.arc(rnd() * w, rnd() * h * .7, .5 + rnd() * 1.1, 0, 7); c.fill(); }
  }
  function render(p) {
    const { w, h } = g;
    const sink = io(seg(p, .1, .62)), rise = out(seg(p, .28, .68)), fall = io(seg(p, .02, .76));
    hills.style.transform = `translate3d(${g.hx}px,${g.hy + sink * g.hh * .69}px,0) scale(${1 + sink * .06})`;
    bowl.style.transform = `translate3d(${g.bx}px,${mix(h * 1.12, g.by, rise)}px,0)`;
    const mx = mix(g.m0.x, g.m1.x, fall), my = mix(g.m0.y, g.m1.y, fall) - Math.sin(fall * Math.PI) * h * .05, r = mix(g.m0.r, g.m1.r, fall) / 130;
    moon.style.transform = `translate3d(${mx}px,${my}px,0) scale(${r},${r * mix(1, YOLK.squash, seg(p, .55, .76))})`;
    craters.style.opacity = 1 - seg(p, .5, .74);
    halo.style.transform = `translate3d(${mx}px,${my}px,0) scale(${w <= 860 ? .6 : 1})`; halo.style.opacity = 1 - seg(p, .45, .75);
    const come = out(seg(p, .66, .8)), lift = io(seg(p, .78, .96)), down = (1 - lift) * 390 * g.u;
    sticks.style.transform = `translate3d(${(1 - come) * g.w * .9}px,${down - (1 - come) * g.w * .24}px,0)`;
    noodles.style.transform = `translate3d(0,${down}px,0)`; noodles.style.opacity = come > .98 ? 1 : 0;
    steam.style.opacity = seg(p, .7, .9);
    const a = seg(p, .03, .17); A.style.opacity = 1 - a; A.style.transform = `translate3d(0,${-a * 60}px,0)`; A.style.visibility = a === 1 ? "hidden" : "visible";
    M.style.opacity = Math.min(seg(p, .24, .32), 1 - seg(p, .5, .58)); M.style.transform = `translate3d(0,${mix(24, -24, seg(p, .24, .58))}px,0)`;
    const b = seg(p, .74, .86); B.style.opacity = b; B.style.transform = `translate3d(0,${(1 - b) * 40}px,0)`; B.style.visibility = b > .01 ? "visible" : "hidden";
  }
  function read() { target = clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - innerHeight) / .93); }
  function tick() {
    raf = 0; const d = target - cur;
    cur = Math.abs(d) < .0006 ? target : cur + d * .16; render(cur);
    if (cur !== target) raf = requestAnimationFrame(tick);
  }
  function still() { layout(); render(1); A.style.cssText = "opacity:1;visibility:visible"; }
  function start() {
    if (reduce.matches) return still();
    read(); if (cur < 0) cur = target; layout();
  }
  addEventListener("scroll", () => { if (reduce.matches) return; read(); if (!raf && target !== cur) raf = requestAnimationFrame(tick); }, { passive: true });
  let lastW = 0, lastH = 0;
  new ResizeObserver(() => { const s = hero.querySelector(".stage"); if (s.clientWidth !== lastW || s.clientHeight !== lastH) { lastW = s.clientWidth; lastH = s.clientHeight; start(); } }).observe(hero.querySelector(".stage"));
  reduce.addEventListener("change", start);
  start();
})();
