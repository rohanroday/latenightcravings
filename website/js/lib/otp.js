// Phone check for the offers list.
//
// DEMO: no message is sent and the code is always 1234. A code that lives in the browser, like this one, proves nothing.
// When WhatsApp is connected, only this file changes: send() and verify() call the server
// (for example POST /api/otp/send and POST /api/otp/verify), and the server makes, sends and checks the code.
export const otp = {
  demoCode: "1234", // delete this line to hide the hint in the pop-up

  async send(phone) {
    await wait(500);
    return { ok: Boolean(phone) };
  },
  async verify(phone, code) {
    await wait(400);
    return { ok: Boolean(phone) && code === this.demoCode };
  },
};

const wait = ms => new Promise(done => setTimeout(done, ms));
