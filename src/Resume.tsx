import type { ReactNode } from "react";
import Markdown from "react-markdown";
import type { Resume as ResumeData } from "./data.ts";
import { Basics } from "./components/Basics.tsx";
import { date, period, Experience } from "./components/Experience.tsx";

function Section({
  id,
  title,
  websiteOnly,
  children,
}: {
  id: string;
  title: string;
  websiteOnly?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className={websiteOnly ? "website-only" : undefined}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Resume({ data }: { data: ResumeData }) {
  return (
    <>
      <Basics basics={data.basics} languages={data.languages} />
      <main>
        <div className="columns">
          <Section id="experience" title="Experience">
            {data.work.map((role) => (
              <Experience key={role.company + role.startDate} role={role} />
            ))}
          </Section>
          <div>
            <Section id="skills" title="Skills">
              <dl>
                {data.skills.map(({ name, keywords }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{keywords.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </Section>
            <Section id="certificates" title="Certifications">
              {data.certificates.map(({ name, date: issued, issuer, url }) => (
                <article key={name}>
                  <h3>
                    {name}
                    <br />
                    <small>{date(issued)}</small>
                  </h3>
                  <p>
                    {issuer}
                    {url && (
                      <>
                        {" "}
                        - <a href={url}>Download</a>
                      </>
                    )}
                  </p>
                </article>
              ))}
            </Section>
            <Section id="publications" title="Speaking">
              {data.publications.map(
                ({ name, publisher, releaseDate, summary, website }) => (
                  <article key={name}>
                    <h3>
                      {name}
                      <br />
                      <small>
                        {publisher} - {date(releaseDate, "short", "numeric")}
                      </small>
                    </h3>
                    <Markdown>{summary}</Markdown>
                    {website && <a href={website}>Read more</a>}
                  </article>
                ),
              )}
            </Section>
          </div>
        </div>
        <div className="columns">
          <div>
            {data.volunteer.length > 0 && (
              <Section
                id="volunteer"
                title="Volunteering"
                websiteOnly={data.volunteer.every((role) => role.websiteOnly)}
              >
                {data.volunteer.map((role) => (
                  <Experience role={role} key={role.organization} />
                ))}
              </Section>
            )}
            <Section id="interests" title="Interests">
              <div className="interests">
                {data.interests.map(({ name, keywords }) => (
                  <div key={name}>
                    <h3>{name}</h3>
                    <ul>
                      {keywords.map((keyword) => (
                        <li key={keyword}>{keyword}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          </div>
          <Section id="education" title="Education">
            {data.education.map((study) => (
              <article key={study.studyType}>
                <h3>
                  {study.studyType}
                  <br />
                  <small>
                    {study.institution} - {study.area} /{" "}
                    {period(study, "short")}
                  </small>
                </h3>
                {study.courses.map((course) => (
                  <Markdown key={course}>{course}</Markdown>
                ))}
              </article>
            ))}
          </Section>
        </div>
        {data.references.length > 0 && (
          <Section id="references" title="References" websiteOnly>
            {data.references.map(({ name, reference }) => (
              <figure key={name}>
                <blockquote>
                  <Markdown>{reference}</Markdown>
                </blockquote>
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </Section>
        )}
      </main>
    </>
  );
}
