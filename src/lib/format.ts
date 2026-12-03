/** Posts are written from Nigeria, so dates read in Lagos time on any server. */
const DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

const SHORT_DATE_TIME = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

/** "24 November 2026". */
export const formatDate = (d: Date) => DATE.format(d);

/** "24 Nov, 14:05", for "last saved" notes. */
export const formatShortDateTime = (d: Date) => SHORT_DATE_TIME.format(d);
