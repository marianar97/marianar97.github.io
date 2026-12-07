// Shows a date written as YYYY-MM-DD like "Nov 27, 2026". Other text is returned as it is.
// The date is read and shown in UTC, so it is the day that was written in every time zone.
export function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.valueOf())
    ? value
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
}
