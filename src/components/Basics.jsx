import { useState } from "react";
import { FaGithub, FaLinkedin, FaStackOverflow, FaGlobe } from "react-icons/fa";
import { Col, Image, Row } from "react-bootstrap";
import ReactMarkdown from "react-markdown";
import Separator from "./Separator";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

const profileIcons = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  "Stack Overflow": FaStackOverflow,
};

const getTextClass = (index, array) => {
  if (index === array.length - 1) {
    return "text-md-end text-start";
  }

  if (index === 0) {
    return "text-start";
  }

  return "text-md-center text-start";
};

const getPhoneHref = (phone = "") => `tel:${phone.replace(/[^\d+]/g, "")}`;

const ProfileIcon = ({ network }) => {
  const Icon = profileIcons[network] ?? FaGlobe;
  return <Icon aria-hidden="true" focusable="false" />;
};

const Summary = ({ name, label, picture, summary }) => {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <Row id="summary">
      <Col xs={12} md>
        <ReactMarkdown>{summary}</ReactMarkdown>
      </Col>
      {picture && !photoFailed && (
        <Col
          xs={12}
          md="auto"
          className="order-first order-md-last mb-3 mb-md-0 text-center"
        >
          <Image
            src={picture}
            alt={`${name}, ${label}`}
            className="profile-picture"
            onError={() => setPhotoFailed(true)}
            fluid
            roundedCircle
            thumbnail
          />
        </Col>
      )}
    </Row>
  );
};

const Basics = ({
  languages,
  basics: {
    name,
    picture,
    label,
    phone,
    email,
    website,
    summary,
    location: { address, postalCode, city, countryCode, region },
    profiles,
  },
}) => (
  <div id="basics">
    <Row className={"pt-2"}>
      <Col lg={6} xs={12}>
        <h1>{name}</h1>
        <h3>{label}</h3>
      </Col>
      <Col lg={2} sm={4} xs={6} className="text-lg-end">
        <ul className="list-unstyled d-grid gap-2 pt-2 pt-lg-4">
          <li>{address}</li>
          <li>
            {city} {region} {postalCode}
          </li>
          <li>{regionNames.of(countryCode) ?? countryCode}</li>
        </ul>
      </Col>
      <Col lg={2} sm={4} xs={6}>
        <ul className="list-unstyled d-grid gap-2 pt-2 pt-lg-4">
          <li>
            <a href={getPhoneHref(phone)}>{phone}</a>
          </li>
          <li>
            <a href={`mailto:${email}`}>{email}</a>
          </li>
          <li>
            <a href={website}>{new URL(website).hostname}</a>
          </li>
        </ul>
      </Col>
      <Col lg={2} sm={4} xs={12} className="text-sm-end">
        <ul className="list-unstyled d-flex flex-wrap d-sm-grid gap-2 pt-2 pt-lg-4">
          {profiles.map(({ network, url }) => (
            <li key={`${network}-${url}`}>
              <span>
                <ProfileIcon network={network} />{" "}
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {network}
                </a>
              </span>
            </li>
          ))}
        </ul>
      </Col>
    </Row>
    <Separator />

    {languages.length > 0 && (
      <>
        <Row id="languages">
          {languages.map(({ language, fluency }, index, array) => (
            <Col
              md={Math.ceil(12 / array.length)}
              key={language}
              className={getTextClass(index, array)}
            >
              <span>
                {language} - <i>{fluency}</i>
              </span>
            </Col>
          ))}
        </Row>
        <hr />
      </>
    )}

    <Summary name={name} label={label} picture={picture} summary={summary} />
  </div>
);

export default Basics;
