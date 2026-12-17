import Markdown from "react-markdown";
import type { Resume } from "../data.ts";

type Dates = { startDate: string; endDate?: string };
export function date(
  value: string,
  month: "short" | "long" = "short",
  day?: "numeric",
) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month,
    day,
    timeZone: "UTC",
  }).format(new Date(value));
}

export function period(
  { startDate, endDate }: Dates,
  month: "short" | "long" = "long",
) {
  const start = date(startDate, month);
  const end = endDate ? date(endDate, month) : "Present";
  return start === end ? start : `${start} - ${end}`;
}

type Role = Resume["work"][number] | Resume["volunteer"][number];

export function Experience({ role }: { role: Role }) {
  const organization = "company" in role ? role.company : role.organization;
  return (
    <article
      data-current={role.endDate ? undefined : true}
      className={
        "websiteOnly" in role && role.websiteOnly
          ? "experience website-only"
          : "experience"
      }
    >
      <div className="role">
        <h3>
          {role.position}{" "}
          <small>
            - <span className="organization">{organization}</span>
          </small>
        </h3>
        <span>{period(role)}</span>
      </div>
      <Markdown>{role.summary}</Markdown>
      {role.highlights.length > 0 && (
        <ul>
          {role.highlights.map((line) => (
            <li key={line}>
              <Markdown>{line}</Markdown>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
