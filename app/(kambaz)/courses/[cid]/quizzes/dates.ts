// Small helpers that turn quiz dates into the text the screens show
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const parseDate = (value: string, time = "00:00:00") =>
  value.length === 10 ? new Date(`${value}T${time}`) : new Date(value);
export const formatDate = (value?: string) => {
  if (!value) return "No date";
  const date = parseDate(value);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};
export const availability = (quiz: { availableDate?: string; untilDate?: string }) => {
  const now = new Date();
  if (quiz.availableDate && now < parseDate(quiz.availableDate)) {
    return `Not available until ${formatDate(quiz.availableDate)}`;
  }
  if (quiz.untilDate && now > parseDate(quiz.untilDate, "23:59:59")) {
    return "Closed";
  }
  return "Available";
};
export const isFacultyRole = (role?: string) => role === "FACULTY" || role === "ADMIN";
