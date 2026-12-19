export const adminDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Karachi",
});

export function mark(value: number | null) {
  return value === null ? "–" : String(Math.round(value * 10) / 10);
}
