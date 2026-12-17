import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { forProfile, resume, schema } from "./data.ts";
import { period } from "./components/Experience.tsx";
import { Resume } from "./Resume.tsx";

const phone = "+1 403 555 0100";
const website = forProfile("website", phone);
const publicPdf = forProfile("public-pdf", phone);
const application = forProfile("application", phone);

test("contact and volunteer details are filtered before rendering", () => {
  expect(JSON.stringify(website)).not.toContain(phone);
  expect(JSON.stringify(publicPdf)).not.toContain(phone);
  expect(publicPdf.volunteer).toEqual(application.volunteer);
  expect(website.volunteer.some((role) => role.websiteOnly)).toBe(true);
  expect(application.volunteer).toEqual(
    resume.volunteer.filter((role) => !role.websiteOnly),
  );
  expect(application.basics.phone).toBe(phone);
  expect(forProfile("application").basics.phone).toBeUndefined();
});

test("the static HTML includes the résumé without client-side rendering", () => {
  const html = renderToStaticMarkup(<Resume data={website} />);
  expect(html).toContain(resume.basics.name);
  expect(html).toContain(`mailto:${resume.basics.email}`);
  expect(html).toContain("Volunteer Leadership");
  expect(html).toContain('id="references"');
  for (const { name } of resume.references) expect(html).toContain(name);
  expect(html).not.toContain("tel:");
  expect(html).not.toContain("gravatar");
  expect(html).toContain('src="./portrait.png"');
  expect(html).toContain('href="./resume.pdf"');
  expect(html).toContain('<a href="https://pixieset.com/">Pixieset</a>');
});

test("the public PDF excludes contact numbers, the portrait and website-only content", () => {
  const html = renderToStaticMarkup(<Resume data={publicPdf} />);
  expect(html).toContain(resume.basics.email);
  expect(html).not.toMatch(/tel:|portrait\.png|Download PDF/);
});

test("the application version includes the private phone link", () => {
  const html = renderToStaticMarkup(<Resume data={application} />);
  expect(html).not.toContain("portrait.png");
  expect(html).toContain('href="tel:+14035550100"');
});

test.each(["public-pdf", "application"] as const)(
  "%s omits testimonials and website-only roles",
  (profile) => {
    const data = forProfile(profile);
    expect(data.references).toEqual([]);
    const html = renderToStaticMarkup(<Resume data={data} />);
    expect(html).not.toMatch(/id="references"|<blockquote|GLAMF/);
    if (!data.volunteer.length) expect(html).not.toContain('id="volunteer"');
  },
);

test("skill order does not depend on keyword count", () => {
  const skills = [
    { name: "First group", keywords: ["One"] },
    { name: "Second group", keywords: ["Two", "Three"] },
  ];
  const html = renderToStaticMarkup(<Resume data={{ ...website, skills }} />);
  expect(html).toMatch(/First group.*Second group.*Two, Three/s);
});

test("periods use UTC dates, collapse equal months and show ongoing work", () => {
  expect(period({ startDate: "2026-03-01" })).toBe("March 2026 - Present");
  expect(
    period({ startDate: "2017-11-06", endDate: "2017-11-07" }, "short"),
  ).toBe("Nov 2017");
  expect(period({ startDate: "2023-01-17", endDate: "2026-03-22" })).toBe(
    "January 2023 - March 2026",
  );
});

test.each([
  { startDate: "2026-02-30" },
  { startDate: "2026-03-01", endDate: "2025-06-01" },
  { highlights: undefined },
  { company: " " },
  { website: "bad url" },
])("validation rejects a malformed role %j", (fields) => {
  expect(
    schema.safeParse({ ...resume, work: [{ ...resume.work[0], ...fields }] })
      .success,
  ).toBe(false);
});

test("private contact data cannot be added to the public source", () => {
  const { basics } = resume;
  for (const extra of [
    { phone },
    { location: { ...basics.location, address: "Example" } },
    { location: { ...basics.location, postalCode: "Example" } },
  ]) {
    expect(
      schema.safeParse({ ...resume, basics: { ...basics, ...extra } }).success,
    ).toBe(false);
  }
});
