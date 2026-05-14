import Publication from "./Publication";
import Separator from "./Separator";

const PublicationList = ({ list }) => (
  <div id={"publications"}>
    <h2 className={"section-title pb-3"}>Speaking</h2>
    {list.map((publication, index, array) => (
      <div key={publication.name}>
        <Publication publication={publication} />
        <Separator index={index} array={array} offset={6} />
      </div>
    ))}
  </div>
);

export default PublicationList;
