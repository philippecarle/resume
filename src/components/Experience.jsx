import { Fragment } from "react";
import ReactMarkdown from "react-markdown";
import { Col, Row } from "react-bootstrap";
import Period from "./Period";

const Experience = ({
  experience: { company, position, summary, startDate, endDate, highlights },
}) => (
  <div className={"experience"}>
    <Row className="align-items-baseline mb-2">
      <Col xs={12} lg>
        <h4 className="mb-0">
          {position} <small>- {company}</small>
        </h4>
      </Col>
      <Col xs={12} lg="auto" className="text-lg-end">
        <p className="mb-0">
          <Period
            startDate={startDate}
            endDate={endDate}
            format={"MMMM YYYY"}
          />
        </p>
      </Col>
    </Row>

    <ReactMarkdown>{summary}</ReactMarkdown>

    {highlights.length > 0 && (
      <ul className="highlights list-condensed">
        {highlights.map((highlight) => (
          <li key={highlight}>
            <ReactMarkdown components={{ p: Fragment }}>
              {highlight}
            </ReactMarkdown>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default Experience;
