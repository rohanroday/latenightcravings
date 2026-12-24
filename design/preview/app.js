(() => {
  const D = window.LNC, $ = id => document.getElementById(id), rs = n => "₹" + n.toLocaleString("en-IN");
  const icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = { get: (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

  // products
  const P = {};
  D.combos.forEach(c => (c.options || [""]).forEach(o => P[c.id + (o ? ":" + o : "")] = { name: o ? `${c.name} (${o})` : c.name, price: c.price }));
  D.menu.forEach(m => m.items.forEach(([name, price]) => P["m:" + name] = { name, price }));
  let cart = Object.fromEntries(Object.entries(store.get("lnc-cart", {})).filter(([k, q]) => P[k] && q > 0));

  const stepper = (k, pop) => `<div class="step${pop ? " pop" : ""}"><button data-dec="${k}" aria-label="One less ${P[k].name}">${icon("minus")}</button><span>${cart[k]}</span><button data-inc="${k}" aria-label="One more ${P[k].name}">${icon("plus")}</button></div>`;
  const slot = (k, combo) => cart[k] ? stepper(k) : `<button class="add" data-inc="${k}" aria-label="Add ${P[k].name}">${combo ? "Add" : icon("plus")}</button>`;

  // combos
  const tilt = [-2, 1.4, -1, 2, -1.6];
  $("rail").innerHTML = D.combos.map((c, i) => `<article class="combo" style="--i:${i};--tilt:${tilt[i]}deg;--w:clamp(${Math.round(360 * c.w / c.h)}px,${(33 * c.w / c.h).toFixed(1)}vw,${Math.round(440 * c.w / c.h)}px)">
    <img src="assets/${c.img}" width="${c.w}" height="${c.h}" alt="${c.name} poster" loading="lazy"><h3>${c.name}</h3><p>${c.has}</p>
    ${c.options ? `<div class="opts" role="radiogroup" aria-label="${c.name} choice">${c.options.map((o, j) => `<label><input type="radio" name="o-${c.id}" value="${o}"${j ? "" : " checked"}><span>${o}</span></label>`).join("")}</div>` : ""}
    <div class="buy"><span class="price">${rs(c.price)}</span><div class="slot" data-combo="${c.id}"></div></div></article>`).join("");
  const comboKey = id => { const r = document.querySelector(`input[name="o-${id}"]:checked`); return r ? `${id}:${r.value}` : id; };
  $("rail").addEventListener("change", paint);

  // menu: one leaflet, three folds
  const cat = m => `<section class="cat cat-${m.id}" id="m-${m.id}" aria-labelledby="h-${m.id}"><div class="cat-top"><img class="dish" src="assets/dish-${m.id}.webp" width="${m.w}" height="${m.h}" alt="" loading="lazy"><h3 id="h-${m.id}"><span>${m.name}</span></h3></div>
    <ul>${m.items.map(([n, p, tag]) => `<li><span class="n">${n}${tag ? ` <em>${tag}</em>` : ""}</span><i class="dots"></i><span class="price">${rs(p)}</span><div class="slot" data-item="m:${n}"></div></li>`).join("")}</ul></section>`;
  $("leaflet").innerHTML = [1, 2, 3].map(f => `<div class="fold fold-${f}">${D.menu.filter(m => m.panel === f).map(cat).join("")}${f === 3 ? `<div class="back"><p class="hand">Can't decide?</p><strong>Get a combo</strong><ul>${D.combos.map(c => `<li><span class="n">${c.name}</span><i class="dots"></i><span class="price">${rs(c.price)}</span></li>`).join("")}</ul><a class="btn primary" href="#combos">See the combos</a></div>` : ""}</div>`).join("");
  $("jump").innerHTML = D.menu.slice().sort((a, b) => a.panel - b.panel).map(m => `<a href="#m-${m.id}">${m.name}</a>`).join("");
  const spy = new IntersectionObserver(en => en.forEach(e => {
    const j = $("jump"), l = j.querySelector(`[href="#${e.target.id}"]`);
    if (!e.isIntersecting) return l.removeAttribute("aria-current");
    l.setAttribute("aria-current", "true"); j.scrollTo({ left: l.offsetLeft - (j.clientWidth - l.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }), { rootMargin: "-35% 0px -64% 0px" });
  document.querySelectorAll(".cat").forEach(c => spy.observe(c));

  // cart
  const num = () => document.querySelector("#pick input:checked").value;
  $("pick").innerHTML = D.numbers.map((n, i) => `<label><input type="radio" name="num" value="${n.id}"${i ? "" : " checked"}><span>${n.label}${icon("tick")}</span></label>`).join("");
  function message() {
    const keys = Object.keys(cart); if (!keys.length) return "Hi Late Night Cravings! I'd like to order.";
    const v = id => $(id).value.trim();
    return ["Hi Late Night Cravings! I'd like to order:", "", ...keys.map(k => `${cart[k]} x ${P[k].name} - ${rs(P[k].price * cart[k])}`), "", `Food total: ${rs(sum())}`, "",
      v("cName") && `Name: ${v("cName")}`, `Address: ${v("cAddr") || "I'll share it here"}`, v("cNote") && `Note: ${v("cNote")}`, "", "Please confirm the delivery charge and time."].filter(x => x || x === "" ).filter((x, i, a) => !(x === "" && a[i - 1] === "")).join("\n");
  }
  const sum = () => Object.keys(cart).reduce((s, k) => s + P[k].price * cart[k], 0), qty = () => Object.values(cart).reduce((a, b) => a + b, 0);
  function link() { const m = message(); $("peek").textContent = m; $("send").href = `https://wa.me/91${num()}?text=${encodeURIComponent(m)}`; }
  function paint() {
    document.querySelectorAll("[data-combo]").forEach(s => s.innerHTML = slot(comboKey(s.dataset.combo), true));
    document.querySelectorAll("[data-item]").forEach(s => s.innerHTML = slot(s.dataset.item));
    const n = qty(), full = n > 0;
    document.querySelectorAll("[data-count]").forEach(c => c.textContent = n);
    $("bar").hidden = !full; $("barText").textContent = `${n} ${n === 1 ? "item" : "items"}, ${rs(sum())}`;
    $("lines").innerHTML = full ? Object.keys(cart).map(k => `<div class="line"><div><b>${P[k].name}</b><small>${rs(P[k].price)} each</small></div>${stepper(k)}<strong>${rs(P[k].price * cart[k])}</strong></div>`).join("")
      : `<div class="empty"><strong>Nothing here yet</strong>Add something from the menu, or just message us and tell us what you're craving.<br><button class="btn dark" data-close>Look at the menu</button></div>`;
    $("filled").hidden = $("peekBox").hidden = !full; $("total").textContent = rs(sum()); $("sendText").textContent = full ? "Send order on WhatsApp" : "Message us on WhatsApp"; link();
  }
  function change(k, d) {
    const was = cart[k] || 0; cart[k] = Math.min(50, was + d); if (cart[k] <= 0) delete cart[k];
    const keep = document.activeElement?.closest("dialog") ? "dialog " : ""; store.set("lnc-cart", cart); paint();
    // keep keyboard focus on the same control after it redraws
    (document.querySelector(`${keep}[data-${d > 0 ? "inc" : "dec"}="${k}"]`) || document.querySelector(`${keep}[data-inc="${k}"]`) || (keep ? $("closeCart") : null))?.focus({ preventScroll: true });
    if (!was) document.querySelectorAll(`main [data-dec="${k}"]`).forEach(b => b.parentElement.classList.add("pop"));
    document.querySelectorAll("[data-count]").forEach(c => { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); });
    $("live").textContent = `${P[k].name}: ${cart[k] || 0} in your order`;
  }
  function fly(from) {
    if (reduce || !from.width) return;
    const to = ($("bar").hidden || innerWidth > 860 ? document.querySelector(".cart-btn") : $("bar")).getBoundingClientRect(), d = document.createElement("i");
    d.className = "fly"; d.style.left = from.left + from.width / 2 + "px"; d.style.top = from.top + from.height / 2 + "px"; document.body.append(d);
    const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2;
    d.animate([{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${x * .45}px,${y * .5 - 90}px) scale(1.15)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.4)` }], { duration: 480, easing: "cubic-bezier(.45,0,.55,1)" }).onfinish = () => d.remove();
  }
  const dlg = $("cart");
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-inc],[data-dec],[data-open-cart],[data-close]"); if (!t) return;
    if (t.dataset.inc) { const r = t.getBoundingClientRect(), inPage = !t.closest("dialog"); change(t.dataset.inc, 1); if (inPage) fly(r); } else if (t.dataset.dec) change(t.dataset.dec, -1);
    else if ("openCart" in t.dataset) dlg.showModal();
    else { dlg.close(); $("menu").scrollIntoView(); }
  });
  $("closeCart").onclick = () => dlg.close();
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("input", link); dlg.addEventListener("change", link);
  const who = store.get("lnc-who", {}); $("cName").value = who.n || ""; $("cAddr").value = who.a || "";
  $("send").addEventListener("click", () => { store.set("lnc-who", { n: $("cName").value, a: $("cAddr").value }); if (qty()) document.dispatchEvent(new Event("lnc-sent")); });

  // contact
  $("nums").innerHTML = D.numbers.map(n => `<div><strong>${n.label}</strong><a class="btn dark" href="tel:+91${n.id}">${icon("call")}Call</a><a class="btn dark" href="https://wa.me/91${n.id}" target="_blank" rel="noopener">${icon("wa")}WhatsApp</a></div>`).join("");

  // open or closed, always in India time
  function clock() {
    const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format().split(":").map(Number);
    const { open, close } = D.hours, isOpen = h >= open || h < close, left = ((close - h + 24) % 24) * 60 - m;
    $("clock").textContent = !isOpen ? "Kitchen opens at 12 PM." : left < 60 ? `Open now. Last ${left} minutes!` : left <= 360 ? `Open now. ${Math.floor(left / 60)} h ${left % 60} min left tonight.` : "Kitchen's open now.";
  }
  clock(); setInterval(clock, 30000);

  // section motion
  const words = $("how"); words.innerHTML = words.textContent.trim().split(" ").map(w => `<span${/WhatsApp/.test(w) ? ' class="wa"' : ""}>${w}</span>`).join(" ");
  document.querySelectorAll(".stamps li").forEach((l, i) => l.style.setProperty("--n", i));
  const spans = [...words.children];
  const leaf = $("leaflet"), foot = $("footSky"), cl = v => Math.min(1, Math.max(0, v)), wide = matchMedia("(min-width:1000px)");
  function scenes() {
    // the leaflet opens like a real folded menu
    const vh = innerHeight, l = leaf.getBoundingClientRect(), open = reduce || !wide.matches ? 1 : cl((vh * .92 - l.top) / (vh * .6)), e = open * (1.35 - .35 * open);
    leaf.style.setProperty("--fold", ((1 - e) * 78).toFixed(2) + "deg"); leaf.style.setProperty("--shade", ((1 - e) * .6).toFixed(3)); leaf.classList.toggle("flat", open === 1);
    if (reduce) return;
    const f = foot.getBoundingClientRect(); if (f.top < vh) $("footMoon").style.transform = `translateY(${((1 - cl((vh - f.top) / f.height)) * 90).toFixed(1)}%)`;
  }
  function scroll() {
    scenes();
    $("top").classList.toggle("solid", scrollY > $("hero").offsetHeight - innerHeight - 40);
    const r = words.getBoundingClientRect(), t = reduce ? 1 : (innerHeight * .88 - r.top) / (r.height + innerHeight * .28);
    spans.forEach((s, i) => s.classList.toggle("on", t > i / spans.length));
  }
  let due = 0; addEventListener("scroll", () => { due ||= requestAnimationFrame(() => { due = 0; scroll(); }); }, { passive: true }); addEventListener("resize", scroll);
  if (!reduce) [["rail", .15], ["card", .45]].forEach(([id, at]) => {
    const el = $(id); el.classList.add("wait");
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { el.classList.remove("wait"); o.disconnect(); } }, { threshold: at }).observe(el);
  });
  if (!reduce) document.querySelectorAll(".dish").forEach(d => { d.classList.add("wait"); new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { d.classList.remove("wait"); o.disconnect(); } }, { threshold: .3 }).observe(d.parentElement); });
  paint(); scroll();
})();
