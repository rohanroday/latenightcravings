// The offers pop-up: WhatsApp number, then a 4-digit code, then done.
import { otp } from "../lib/otp.js";
import { parseMobile, prettyMobile } from "../lib/phone.js";
import { storage } from "../lib/storage.js";
import { $ } from "./dom.js";
import { setUpDialog } from "./dialog.js";

const VERIFIED = "lnc-number", ASKED = "lnc-asked";
const WEEK = 7 * 24 * 60 * 60 * 1000, MAX_TRIES = 5, RESEND_SECONDS = 30, DWELL = 1600;
const TITLES = { 1: "askTitle", 2: "codeTitle", 3: "doneTitle" };

export function mountNumberPopup() {
  const popup = $("ask"), cartDrawer = $("cart"), phone = $("phone"), code = $("code");
  const phoneForm = $("askPhone"), codeForm = $("askCode"), resend = $("resend");
  const boxes = [...$("codeBox").querySelectorAll("i")], egg = $("egg");
  let number = "", tries = 0, left = 0, timer = 0, busy = false, sentOrder = false, ordering = false;

  /* steps */
  function show(step) {
    phoneForm.hidden = step !== 1; codeForm.hidden = step !== 2; $("askDone").hidden = step !== 3;
    popup.dataset.step = step;
    popup.setAttribute("aria-labelledby", TITLES[step]);
  }
  function setError(input, message) {
    $(`${input.id}Err`).textContent = message;
    input.setAttribute("aria-invalid", String(Boolean(message)));
  }
  async function working(form, job) {
    busy = true; form.querySelector(".primary").setAttribute("aria-busy", "true");
    try { return await job(); } catch { return null; } finally { busy = false; form.querySelector(".primary").removeAttribute("aria-busy"); }
  }
  function open() {
    if (popup.open || cartDrawer.open) return;
    show(storage.get(VERIFIED) ? 3 : 1);
    setError(phone, "");
    popup.showModal();
    // on phones, don't throw the keyboard up before they've read what this is
    if (popup.dataset.step === "1" && matchMedia("(pointer: fine)").matches) phone.focus();
    else popup.querySelector("[data-close-dialog]").focus({ preventScroll: true });
  }

  /* step 1: number */
  phone.addEventListener("input", () => setError(phone, ""));
  phoneForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    const parsed = parseMobile(phone.value);
    if (!parsed) { setError(phone, "Enter a 10-digit Indian mobile number."); return phone.focus(); }
    number = parsed;
    if (!(await working(phoneForm, () => otp.send(number)))?.ok) return setError(phone, "The code didn't send. Check your connection and try again.");
    if (!popup.open) return;
    $("sentTo").textContent = prettyMobile(number);
    $("demo").textContent = otp.demoCode ? `Demo version: no message is sent. Use ${otp.demoCode}.` : "";
    show(2); freshCode();
  });
  $("askChange").addEventListener("click", () => { clearInterval(timer); show(1); phone.focus(); });

  /* step 2: code */
  function freshCode() { tries = 0; clearCode(); setError(code, ""); countDown(); code.focus(); }
  function clearCode() { code.value = ""; drawCode(); }
  function drawCode() {
    const { length } = code.value;
    boxes.forEach((box, i) => { box.textContent = code.value[i] ?? ""; box.classList.toggle("next", i === Math.min(length, 3)); });
    egg.style.transform = popup.dataset.step === "3" ? "" : `translateY(${16 - length * 5}px)`;
  }
  function countDown() {
    clearInterval(timer); left = RESEND_SECONDS;
    const draw = () => { resend.disabled = left > 0; resend.textContent = left > 0 ? `Send again in 0:${String(left).padStart(2, "0")}` : "Send a new code"; };
    draw();
    timer = setInterval(() => { left--; draw(); if (left <= 0) clearInterval(timer); }, 1000);
  }
  resend.addEventListener("click", async () => {
    if (busy || left > 0) return;
    if ((await working(codeForm, () => otp.send(number)))?.ok) freshCode(); else setError(code, "The code didn't send. Try again.");
  });
  code.addEventListener("input", () => {
    code.value = code.value.replace(/\D/g, "").slice(0, 4);
    drawCode();
    if (tries < MAX_TRIES) setError(code, "");
    if (code.value.length === 4) codeForm.requestSubmit();
  });
  codeForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    if (tries >= MAX_TRIES) return setError(code, "Too many tries. Send a new code.");
    if (code.value.length < 4) { setError(code, "Enter all 4 digits."); return code.focus(); }
    const result = await working(codeForm, () => otp.verify(number, code.value));
    if (!popup.open || popup.dataset.step !== "2") return;
    if (!result) return setError(code, "We couldn't check that. Try again.");
    if (!result.ok) {
      tries++; clearCode();
      setError(code, tries >= MAX_TRIES ? "Too many tries. Send a new code." : "That code isn't right. Try again.");
      shake($("codeBox"));
      return code.focus();
    }
    clearInterval(timer);
    storage.set(VERIFIED, { phone: number, verifiedAt: new Date().toISOString() }); // later: saved by the server
    show(3); egg.style.transform = "";
    $("doneTitle").focus({ preventScroll: true });
  });

  /* opening and closing */
  setUpDialog(popup);
  popup.addEventListener("close", () => { storage.set(ASKED, Date.now()); clearInterval(timer); });

  // It opens by itself once a visitor is looking at the food. If they have started an order it waits until the
  // order is sent or they reach the loyalty card. Closed means closed for a week.
  const mayAsk = () => !storage.get(VERIFIED) && Date.now() - storage.get(ASKED, 0) > WEEK;
  function openAfterLookingAt(element, threshold, ready) {
    let dwell = 0;
    const watcher = new IntersectionObserver(([entry]) => {
      clearTimeout(dwell);
      if (entry.isIntersecting) dwell = setTimeout(() => {
        if (!mayAsk()) return watcher.disconnect();
        if (ready() && !cartDrawer.open) { watcher.disconnect(); open(); }
      }, DWELL);
    }, { threshold });
    watcher.observe(element);
  }
  if (mayAsk()) {
    openAfterLookingAt($("rail"), .4, () => !ordering);
    openAfterLookingAt($("rewards"), .5, () => true);
  }
  document.addEventListener("click", event => {
    if (event.target.closest("[data-inc]")) ordering = true;
    if (event.target.closest("[data-ask]")) open();
  });
  document.addEventListener("order-sent", () => { sentOrder = true; });
  cartDrawer.addEventListener("close", () => { if (sentOrder && mayAsk()) setTimeout(open, 500); sentOrder = false; });
  drawCode();
}

const shake = element => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.animate([0, -8, 7, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 280, easing: "ease-out" });
};
