import { FaGithub, FaLinkedin } from "react-icons/fa";
import {
  LuDownload,
  LuGlobe,
  LuMail,
  LuMapPin,
  LuMoon,
  LuPause,
  LuPhone,
  LuPlay,
  LuSun,
} from "react-icons/lu";
import type { IconType } from "react-icons";
import Markdown from "react-markdown";
import type { Resume } from "../data.ts";

const icons: Record<string, IconType> = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
};
const countries = new Intl.DisplayNames(["en"], { type: "region" });

export function Basics({
  basics,
  languages,
}: Pick<Resume, "basics" | "languages">) {
  const { name, label, phone, email, website, profiles, location, summary } =
    basics;
  return (
    <header id="basics">
      {basics.repositoryUrl && (
        <div className="ribbon website-only">
          <a
            href={basics.repositoryUrl}
            aria-label="See on GitHub – résumé source code"
          >
            See on <FaGithub aria-hidden="true" />
          </a>
        </div>
      )}
      <div className="masthead">
        {basics.pdfUrl && (
          <div className="tools website-only">
            <a
              className="download"
              href={basics.pdfUrl}
              download="Philippe-Carle-Resume.pdf"
            >
              <LuDownload aria-hidden="true" /> Download PDF
            </a>
            <button
              id="theme"
              type="button"
              aria-label="Toggle dark mode"
              hidden
            >
              <LuSun aria-hidden="true" />
              <LuMoon aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="identity">
          {basics.picture && (
            <img
              className="website-only"
              src={basics.picture}
              width="104"
              height="104"
              alt={`${name}, ${label}`}
            />
          )}
          <div>
            <h1>{name}</h1>
            <p>{label}</p>
          </div>
        </div>
        <div className="contact">
          <div className="location">
            <LuMapPin aria-hidden="true" />
            <span>
              {location.city}, {location.region}
            </span>
            <span>{countries.of(location.countryCode)}</span>
          </div>
          <div className="channels">
            {phone && (
              <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                <LuPhone aria-hidden="true" />
                {phone}
              </a>
            )}
            <a href={`mailto:${email}`}>
              <LuMail aria-hidden="true" />
              {email}
            </a>
            <a href={website}>
              <LuGlobe aria-hidden="true" />
              {website}
            </a>
          </div>
          <div className="profiles">
            {profiles.map(({ network, url }) => {
              const Icon = icons[network] ?? LuGlobe;
              return (
                <a key={url} href={url} rel="me">
                  <Icon aria-hidden="true" />
                  {network}
                </a>
              );
            })}
          </div>
        </div>
        <div className="art">
          {basics.picture && (
            <>
              <button
                type="button"
                className="particles website-only"
                aria-label="Reveal initials in the particles"
                hidden
              >
                <canvas
                  width="784"
                  height="560"
                  aria-hidden="true"
                  data-initials={name
                    .split(/\s+/)
                    .map((word) => word[0])
                    .join("")}
                />
              </button>
              <button
                type="button"
                className="motion website-only"
                aria-label="Pause animation"
                hidden
              >
                <LuPause aria-hidden="true" />
                <LuPlay aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
      <ul id="languages">
        {languages.map(({ language, fluency }) => (
          <li key={language}>
            {language} <span>{fluency}</span>
          </li>
        ))}
      </ul>
      <div id="summary">
        <Markdown>{summary}</Markdown>
      </div>
    </header>
  );
}
