const DATE_FORMAT_OPTIONS = {
  "MMMM YYYY": { month: "long", year: "numeric" },
  "MMM YYYY": { month: "short", year: "numeric" },
  "MMM D, YYYY": { month: "short", day: "numeric", year: "numeric" },
};

const parseDate = (value) => {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  }

  return new Date(value);
};

export const formatDate = (value, format = "MMMM YYYY") => {
  const date = parseDate(value);
  const options =
    DATE_FORMAT_OPTIONS[format] ?? DATE_FORMAT_OPTIONS["MMMM YYYY"];

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    timeZone: "UTC",
    ...options,
  }).format(date);
};
