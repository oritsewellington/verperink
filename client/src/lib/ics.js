/** Builds and downloads an .ics calendar file so clients can add their session to any calendar app. */
const stamp = (d) =>
  new Date(d)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
const esc = (s = "") =>
  String(s)
    .replace(/([,;\\])/g, "\\$1")
    .replace(/\n/g, "\\n");

export function downloadIcs({
  title,
  description,
  startAt,
  endAt,
  location,
  uid,
}) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ink and Oath//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${uid}@inkandoath`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(startAt)}`,
    `DTEND:${stamp(endAt)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(description)}`,
    location ? `LOCATION:${esc(location)}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${uid}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
