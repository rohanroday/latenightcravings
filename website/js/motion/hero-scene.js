// The main animation: the moon sinks over Gangtok and lands in a bowl of ramen as the egg yolk.
// Tied to scroll, so it plays forwards and backwards. p runs from 0 (top of the page) to 1 (bowl served).
import { clamp, reduced } from "./scroll.js";
import { isGliding } from "./smooth-scroll.js";

const $ = id => document.getElementById(id);
const during = (p, from, to) => clamp((p - from) / (to - from));
const easeInOut = t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = t => 1 - (1 - t) ** 3;
const mix = (a, b, t) => a + (b - a) * t;

// where the egg's empty centre sits in bowl.webp, which is 1392px wide
const BOWL_WIDTH = 1392, YOLK = { x: 325, y: 451, r: 103, squash: .885 };
const HILLS_RATIO = 2752 / 1536, MOON_RADIUS = 130;
const CATCH_UP = 10.5, CATCH_UP_GLIDING = 60; // how quickly the picture follows the scroll, per second. The same on 60Hz and 120Hz screens.
// While Lenis glides, the scroll is already smooth, so the picture stays right with it

export function mountHero() {
  const hero = $("hero"), stage = hero.querySelector(".stage");
  const el = Object.fromEntries(["moon", "bowl", "hills", "halo", "craters", "sticks", "noodles", "steam", "copyA", "copyB", "copyMid", "stars"].map(id => [id, $(id)]));
  let size, current = -1, target = 0, frame = 0, lastTime = 0;

  function measure() {
    const w = stage.clientWidth, h = stage.clientHeight, small = w <= 860;
    const hillsH = small ? h * .66 : Math.max(h * .98, w / HILLS_RATIO), hillsW = hillsH * HILLS_RATIO;
    const bowlW = small ? Math.min(w * 1.16, h * .72) : Math.min(w * .62, h * 1.08);
    const unit = bowlW / BOWL_WIDTH, bowlX = (small ? w * .5 : w * .57) - bowlW / 2, bowlY = small ? h * .53 : h * .47;
    el.hills.style.width = `${hillsW}px`; el.hills.style.height = `${hillsH}px`;
    el.bowl.style.width = `${bowlW}px`;
    size = {
      w, h, small, unit, bowlX, bowlY, hillsH, hillsX: -(hillsW - w) * (small ? .72 : .8),
      moonFrom: small ? { x: w * .76, y: h * .185, r: Math.min(w * .145, h * .068) } : { x: w * .6, y: h * .29, r: Math.min(w * .078, h * .135) },
      moonTo: { x: bowlX + YOLK.x * unit, y: bowlY + YOLK.y * unit, r: YOLK.r * unit },
    };
    drawStars(w, h);
  }

  function drawStars(w, h) {
    const scale = Math.min(devicePixelRatio || 1, 2), sky = el.stars.getContext("2d");
    el.stars.width = w * scale; el.stars.height = h * scale;
    sky.scale(scale, scale); sky.fillStyle = "#FFE9C9";
    let seed = 7;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647; // same stars every time
    for (let i = 0; i < 90; i++) {
      sky.globalAlpha = .15 + random() * .55;
      sky.beginPath(); sky.arc(random() * w, random() * h * .7, .5 + random() * 1.1, 0, 7); sky.fill();
    }
  }

  function draw(p) {
    const { w, h, small, unit } = size, move = (node, x, y, rest = "") => { node.style.transform = `translate3d(${x}px, ${y}px, 0) ${rest}`; };
    const showCopy = (node, opacity, y) => { node.style.opacity = opacity; node.style.visibility = opacity > .01 ? "visible" : "hidden"; move(node, 0, y); };

    // 1. the hills sink away while the bowl comes up
    const sink = easeInOut(during(p, .1, .62));
    move(el.hills, size.hillsX, h - size.hillsH + sink * size.hillsH * .69, `scale(${1 + sink * .06})`);
    move(el.bowl, size.bowlX, mix(h * 1.12, size.bowlY, easeOut(during(p, .28, .68))));

    // 2. the moon falls, loses its craters and becomes the yolk
    const fall = easeInOut(during(p, .02, .76)), { moonFrom: a, moonTo: b } = size;
    const x = mix(a.x, b.x, fall), y = mix(a.y, b.y, fall) - Math.sin(fall * Math.PI) * h * .05, r = mix(a.r, b.r, fall) / MOON_RADIUS;
    move(el.moon, x, y, `scale(${r}, ${r * mix(1, YOLK.squash, during(p, .55, .76))})`);
    el.craters.style.opacity = 1 - during(p, .5, .74);
    move(el.halo, x, y, `scale(${small ? .6 : 1})`);
    el.halo.style.opacity = 1 - during(p, .45, .75);

    // 3. chopsticks come in and lift the noodles
    const arrive = easeOut(during(p, .66, .8)), down = (1 - easeInOut(during(p, .78, .96))) * 390 * unit;
    move(el.sticks, (1 - arrive) * w * .9, down - (1 - arrive) * w * .24);
    move(el.noodles, 0, down);
    el.noodles.style.opacity = arrive > .98 ? 1 : 0;
    el.steam.style.opacity = during(p, .7, .9);

    // words
    const leave = during(p, .03, .17), serve = during(p, .74, .86);
    showCopy(el.copyA, 1 - leave, leave * -60);
    showCopy(el.copyMid, Math.min(during(p, .24, .32), 1 - during(p, .5, .58)), mix(24, -24, during(p, .24, .58)));
    showCopy(el.copyB, serve, (1 - serve) * 40);
  }

  const readScroll = () => { target = clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - innerHeight) / .93); };
  function tick(now) {
    const gap = target - current, seconds = lastTime ? (now - lastTime) / 1000 : 1 / 60;
    lastTime = now;
    current = Math.abs(gap) < .0006 ? target : current + gap * (1 - Math.exp(-(isGliding() ? CATCH_UP_GLIDING : CATCH_UP) * seconds));
    draw(current);
    frame = current === target ? (lastTime = 0) : requestAnimationFrame(tick);
  }
  function start() {
    measure();
    if (reduced.matches) { // a finished still picture instead
      draw(1);
      el.copyA.style.cssText = "opacity:1;visibility:visible";
      return;
    }
    readScroll();
    if (current < 0) current = target;
    draw(current);
    if (current !== target) frame ||= requestAnimationFrame(tick);
  }

  addEventListener("scroll", () => {
    if (reduced.matches) return;
    readScroll();
    if (target !== current) frame ||= requestAnimationFrame(tick);
  }, { passive: true });
  reduced.addEventListener("change", start);
  new ResizeObserver(start).observe(stage);
  new IntersectionObserver(([entry]) => stage.classList.toggle("asleep", !entry.isIntersecting)).observe(hero); // stops the steam off screen
  start();
  stage.classList.add("ready");
}
