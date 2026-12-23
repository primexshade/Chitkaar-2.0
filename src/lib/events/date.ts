const eventTimeZone = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: eventTimeZone,
});

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: eventTimeZone,
});

export function formatEventSchedule(start: string | null, end: string | null, timeKnown = true) {
  if (!start) return { date: "Date not specified", time: "" };
  const startDate = dateFormatter.format(new Date(start));
  if (!timeKnown) return { date: startDate, time: "Time not specified" };
  const startTime = timeFormatter.format(new Date(start));
  const endDate = end ? dateFormatter.format(new Date(end)) : null;
  const endTime = end ? timeFormatter.format(new Date(end)) : null;
  const date = endDate && endDate !== startDate ? `${startDate} - ${endDate}` : startDate;
  const time = endTime ? `${startTime} - ${endTime} IST` : `${startTime} IST`;
  return { date, time };
}
