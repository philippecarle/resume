import Skill from "./Skill";

const Skills = ({ skills }) => (
  <section id="skills">
    <h2 className="section-title pb-3">Skills</h2>
    <dl>
      {skills.map((skill) => (
        <Skill key={skill.name} skill={skill} />
      ))}
    </dl>
  </section>
);

export default Skills;
