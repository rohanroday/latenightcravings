// Is the kitchen open? Always worked out in the shop's own time zone, wherever the visitor is.
export function kitchenStatus({ open, close }, hour, minute) {
  const isOpen = open < close ? hour >= open && hour < close : hour >= open || hour < close;
  if (!isOpen) return `Kitchen opens at ${clockLabel(open)}.`;
  const left = ((close - hour + 24) % 24) * 60 - minute;
  if (left <= 60) return left === 1 ? "Open now. Last minute!" : `Open now. Last ${left} minutes!`;
  if (left <= 360) return `Open now. ${Math.floor(left / 60)} h ${left % 60} min left tonight.`;
  return "Kitchen's open now.";
}

export const clockLabel = hour => `${hour % 12 || 12} ${hour % 24 < 12 ? "AM" : "PM"}`;

export function timeIn(timeZone, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  return parts.split(":").map(Number);
}
