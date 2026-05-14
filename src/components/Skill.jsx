const levelIcons = {
  Development: "🎖️",
  Database: "🥞",
  Testing: "🌵",
  AWS: "☁️",
  "Best Practices": "💂",
  DevOps: "❤️",
  "System Administration": "👷‍♂️",
  "Project Leadership": "🎬",
  Design: "🧓",
};

const SkillLevel = ({ name, level }) => (
  <small>
    {levelIcons[name] && <span aria-hidden="true">{levelIcons[name]} </span>}
    {level}
  </small>
);

const Skill = ({ skill: { name, level, keywords } }) => (
  <div className={"mb-3"}>
    <h4 className={"pb-2"}>
      {name}
      <br />
      <SkillLevel name={name} level={level} />
    </h4>
    <ul className={"list-condensed list-unstyled keywords"}>
      {keywords.map((keyword) => (
        <li key={keyword}>{keyword}</li>
      ))}
    </ul>
  </div>
);

export default Skill;
