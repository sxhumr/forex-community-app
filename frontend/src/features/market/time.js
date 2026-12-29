/**
 * Formats Unix seconds in the viewer's time zone. Daily prices belong to a
 * calendar date rather than a moment, so those stay in UTC.
 */
export function timeFormatter(options, isDaily) {
  const format = new Intl.DateTimeFormat(
    undefined,
    isDaily ? { ...options, timeZone: "UTC" } : options
  );
  return (time) => format.format(new Date(time * 1000));
}

/** Full date for daily prices, date and time for the rest. */
export const pointTimeFormatter = (isDaily) =>
  timeFormatter(isDaily ? { dateStyle: "medium" } : { dateStyle: "medium", timeStyle: "short" }, isDaily);
