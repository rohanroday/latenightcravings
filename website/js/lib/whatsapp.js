// Turns an order into the message that is waiting for the customer when WhatsApp opens. Nothing is sent from the site.
import { rupees } from "./format.js";

export function orderMessage({ shopName, lines, total, name = "", address = "", note = "" }) {
  if (!lines.length) return `Hi ${shopName}! I'd like to order.`;
  const details = [
    name.trim() && `Name: ${name.trim()}`,
    `Address: ${address.trim() || "I'll share it here"}`,
    note.trim() && `Note: ${note.trim()}`,
  ].filter(Boolean);
  return [
    `Hi ${shopName}! I'd like to order:`,
    "",
    ...lines.map(line => `${line.qty} x ${line.name} - ${rupees(line.sum)}`),
    "",
    `Food total: ${rupees(total)}`,
    "",
    ...details,
    "",
    "Please confirm the delivery charge and time.",
  ].join("\n");
}

export const whatsappLink = (number, message) =>
  `https://wa.me/91${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
