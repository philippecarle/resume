import { formatDate } from "../utils/date";

const Period = ({
  startDate,
  endDate,
  format = "MMMM YYYY",
  defaultValue = "Present",
}) => {
  const start = startDate ? formatDate(startDate, format) : defaultValue;
  const end = endDate ? formatDate(endDate, format) : defaultValue;

  return start !== end ? `${start} - ${end}` : start;
};

export default Period;
