const Skill = ({ skill: { name, keywords } }) => (
  <div>
    <dt>{name}</dt>
    <dd>{keywords.join(", ")}</dd>
  </div>
);

export default Skill;
