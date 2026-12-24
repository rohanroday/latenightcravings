// Accepts "+91 98320 12345", "098320 12345" and so on. Returns ten digits, or null if it isn't an Indian mobile number.
export function parseMobile(text) {
  const digits = String(text).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export const prettyMobile = digits => `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
