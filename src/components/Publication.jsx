import ReactMarkdown from "react-markdown";
import { formatDate } from "../utils/date";

const Publication = ({
  publication: { name, publisher, releaseDate, website, summary },
}) => (
  <div className={"mb-3"}>
    <h4 className={"pb-2"}>
      {name}
      <br />
      <small>
        {publisher} - {formatDate(releaseDate, "MMM D, YYYY")}
      </small>
    </h4>
    <ReactMarkdown>{summary}</ReactMarkdown>
    {website && (
      <p>
        <a href={website}>Read more</a>
      </p>
    )}
  </div>
);

export default Publication;
