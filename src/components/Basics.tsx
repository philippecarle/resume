import {
  FaDownload,
  FaGithub,
  FaLinkedin,
  FaGlobe,
  FaMoon,
  FaSun,
  FaArrowRight,
} from "react-icons/fa";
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
      {basics.pdfUrl && (
        <div className="tools website-only">
          <a
            className="download"
            href={basics.pdfUrl}
            download="Philippe-Carle-Resume.pdf"
          >
            <FaDownload aria-hidden="true" /> Download PDF
          </a>
          <button
            id="theme"
            type="button"
            aria-label="Toggle dark mode"
            aria-pressed="false"
            hidden
          >
            <FaMoon aria-hidden="true" />
            <FaArrowRight aria-hidden="true" />
            <FaSun aria-hidden="true" />
          </button>
        </div>
      )}
      <div className="contact">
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
        <div className="location">
          <span>
            {location.city}, {location.region}
          </span>
          <span>{countries.of(location.countryCode)}</span>
        </div>
        <div className="channels">
          {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>}
          <a href={`mailto:${email}`}>{email}</a>
          <a href={website}>{website}</a>
        </div>
        <div className="profiles">
          {profiles.map(({ network, url }) => {
            const Icon = icons[network] ?? FaGlobe;
            return (
              <span key={url}>
                <Icon aria-hidden="true" />{" "}
                <a href={url} rel="me">
                  {network}
                </a>
              </span>
            );
          })}
        </div>
      </div>
      <ul id="languages">
        {languages.map(({ language, fluency }) => (
          <li key={language}>
            {language} - <i>{fluency}</i>
          </li>
        ))}
      </ul>
      <div id="summary">
        <Markdown>{summary}</Markdown>
      </div>
    </header>
  );
}
