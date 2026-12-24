// The number pop-up: phone, then code, then done. Shows itself once, never on top of an order in progress.
(() => {
  const $ = id => document.getElementById(id), otp = window.LNC_OTP, box = $("ask"), cart = $("cart");
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const WEEK = 6048e5, MAX = 5;
  let phone = "", tries = 0, wait = 0, timer = 0, busy = false, sent = false;

  const show = step => { $("askPhone").hidden = step !== 1; $("askCode").hidden = step !== 2; $("askDone").hidden = step !== 3; box.dataset.step = step; box.setAttribute("aria-labelledby", ["", "askTitle", "codeTitle", "doneTitle"][step]); };
  const err = (id, msg) => { $(id + "Err").textContent = msg; $(id).setAttribute("aria-invalid", !!msg); };
  const load = (form, on) => { busy = on; form.querySelector(".primary").setAttribute("aria-busy", on); };
  function open() {
    if (box.open || cart.open) return;
    if (get("lnc-number")) show(3); else { show(1); err("phone", ""); }
    box.showModal(); if (box.dataset.step === "1" && matchMedia("(pointer:fine)").matches) $("phone").focus(); else $("askClose").focus({ preventScroll: true });
  }
  // automatic opening: once a visitor is looking at the food, unless they have started an order, in which case it
  // waits until the order is sent or they reach the loyalty card. Closed means closed for a week.
  const may = () => !get("lnc-number") && Date.now() - (get("lnc-asked") || 0) > WEEK;
  let ordering = false;
  document.addEventListener("click", e => { if (e.target.closest("[data-inc]")) ordering = true; });
  function watch(id, at, ready) {
    let dwell = 0;
    new IntersectionObserver((en, o) => {
      clearTimeout(dwell);
      if (en[0].isIntersecting) dwell = setTimeout(() => { if (!may()) return o.disconnect(); if (ready() && !cart.open) { o.disconnect(); open(); } }, 1600);
    }, { threshold: at }).observe($(id));
  }
  if (may()) { watch("rail", .4, () => !ordering); watch("rewards", .5, () => true); }
  document.addEventListener("lnc-sent", () => sent = true);
  cart.addEventListener("close", () => { if (sent && may()) setTimeout(open, 500); sent = false; });
  document.addEventListener("click", e => { if (e.target.closest("[data-ask]")) open(); });

  box.addEventListener("close", () => { set("lnc-asked", Date.now()); clearInterval(timer); });
  $("askClose").onclick = $("askBack").onclick = () => box.close();
  box.addEventListener("click", e => { if (e.target === box) box.close(); });

  function countdown() {
    clearInterval(timer); wait = 30; const b = $("resend");
    const draw = () => { b.disabled = wait > 0; b.textContent = wait > 0 ? `Send again in 0:${String(wait).padStart(2, "0")}` : "Send a new code"; };
    draw(); timer = setInterval(() => { wait--; draw(); if (wait <= 0) clearInterval(timer); }, 1000);
  }
  async function send(form) {
    load(form, true); const r = await otp.send(phone).catch(() => ({ ok: false })); load(form, false); return r.ok;
  }
  $("phone").addEventListener("input", () => err("phone", ""));
  $("askPhone").addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return;
    const n = $("phone").value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(n)) { err("phone", "Enter a 10-digit Indian mobile number."); return $("phone").focus(); }
    phone = n; if (!await send(e.target)) return err("phone", "The code didn't send. Check your connection and try again.");
    tries = 0; $("sentTo").textContent = `+91 ${n.slice(0, 5)} ${n.slice(5)}`; $("code").value = ""; draw(); err("code", "");
    $("demo").textContent = otp.demoCode ? `Demo version: no message is sent. Use ${otp.demoCode}.` : "";
    show(2); countdown(); $("code").focus();
  });
  $("askChange").onclick = () => { clearInterval(timer); show(1); $("phone").focus(); };
  $("resend").onclick = async () => { if (busy || wait > 0) return; if (await send($("askCode"))) { tries = 0; $("code").value = ""; draw(); err("code", ""); countdown(); $("code").focus(); } else err("code", "The code didn't send. Try again."); };

  const cells = [...$("codeBox").querySelectorAll("i")];
  function draw() { const v = $("code").value; cells.forEach((c, i) => { c.textContent = v[i] || ""; c.classList.toggle("next", i === Math.min(v.length, 3)); }); box.style.setProperty("--n", v.length); }
  $("code").addEventListener("input", () => {
    $("code").value = $("code").value.replace(/\D/g, "").slice(0, 4); draw(); if ($("codeErr").textContent && tries < MAX) err("code", "");
    if ($("code").value.length === 4) $("askCode").requestSubmit();
  });
  $("askCode").addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return; const v = $("code").value;
    if (tries >= MAX) return err("code", "Too many tries. Send a new code.");
    if (v.length < 4) { err("code", "Enter all 4 digits."); return $("code").focus(); }
    load(e.target, true); const r = await otp.verify(phone, v).catch(() => null); load(e.target, false);
    if (!box.open || box.dataset.step !== "2") return;
    if (!r) return err("code", "We couldn't check that. Try again.");
    if (!r.ok) {
      tries++; $("code").value = ""; draw(); err("code", tries >= MAX ? "Too many tries. Send a new code." : "That code isn't right. Try again.");
      $("codeBox").classList.remove("no"); void $("codeBox").offsetWidth; $("codeBox").classList.add("no"); return $("code").focus();
    }
    clearInterval(timer); set("lnc-number", { phone, verifiedAt: new Date().toISOString() }); show(3); $("doneTitle").focus({ preventScroll: true });
  });
  draw();
})();
