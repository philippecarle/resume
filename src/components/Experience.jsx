import { Fragment } from "react";
import ReactMarkdown from "react-markdown";
import { Col, Row } from "react-bootstrap";
import Period from "./Period";

const Experience = ({
  experience: { company, position, summary, startDate, endDate, highlights },
}) => (
  <div className={"experience"}>
    <Row>
      <Col xs={8}>
        <h4 className={"pb-2"}>
          {position} <small>- {company}</small>
        </h4>
      </Col>
      <Col xs={4} className={"text-end"}>
        <p className={"pt-1"}>
          <Period
            startDate={startDate}
            endDate={endDate}
            format={"MMMM YYYY"}
          />
        </p>
      </Col>
    </Row>

    <div className={"text-justify"}>
      <ReactMarkdown>{summary}</ReactMarkdown>
    </div>

    {highlights.length > 0 && (
      <div className="highlights">
        <p className="mt-3">
          <u>Highlights:</u>
        </p>

        <ul className="list-condensed">
          {highlights.map((highlight) => (
            <li key={highlight}>
              <ReactMarkdown components={{ p: Fragment }}>
                {highlight}
              </ReactMarkdown>
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export default Experience;
