// Phone check. DEMO: no message is sent and the code is always 1234.
// When WhatsApp is connected, only this file changes: send() and verify() call the server, and the server makes
// and checks the code. A code that lives in the browser, like this one, proves nothing.
window.LNC_OTP = {
  demoCode: "1234", // remove this line to hide the hint in the pop-up
  async send(phone) { await new Promise(r => setTimeout(r, 500)); return { ok: true }; },
  async verify(phone, code) { await new Promise(r => setTimeout(r, 400)); return { ok: code === this.demoCode }; },
};
