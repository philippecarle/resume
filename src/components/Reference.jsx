import { Fragment } from "react";
import { Figure } from "react-bootstrap";
import ReactMarkdown from "react-markdown";

const Reference = ({ reference: { name, reference } }) => (
  <Figure>
    <blockquote className="blockquote">
      <ReactMarkdown components={{ p: Fragment }}>{reference}</ReactMarkdown>
    </blockquote>
    <Figure.Caption className="blockquote-footer">{name}</Figure.Caption>
  </Figure>
);

export default Reference;
