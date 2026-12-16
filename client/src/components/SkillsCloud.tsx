import { useMemo, useState } from "react";
import facts from "@/data/facts";

const GROUPS = [
  { title: "AI / ML", skills: ["Python", "1D CNN", "XGBoost", "RAG", "LangChain", "LangGraph"] },
  { title: "Backend", skills: ["FastAPI", "Flask", "PostgreSQL", "ChromaDB"] },
  { title: "Hardware / IoT", skills: ["Raspberry Pi 4", "ESP32"] },
  { title: "Web", skills: ["React", "TypeScript", "Next.js", "Tailwind"] },
  { title: "Tools", skills: ["Webots", "OpenCV"] },
];

export default function SkillsCloud() {
  const [active, setActive] = useState<string | null>(null);
  const groups = useMemo(() => GROUPS.map((group) => ({
    ...group,
    skills: group.skills.map((name) => ({ name, projects: facts.projects.filter((project) => {
      const text = `${project.stack.join(" ")} ${project.summary}`.toLowerCase();
      return text.includes(name.toLowerCase());
    }) })).filter((skill) => skill.projects.length > 0),
  })).filter((group) => group.skills.length), []);

  const highlight = (skill: (typeof groups)[number]["skills"][number], enabled: boolean) => {
    setActive(enabled ? skill.name : null);
    skill.projects.forEach((project) => {
      document.getElementById(`project-${project.id}`)?.classList.toggle("skill-project-highlight", enabled);
    });
  };

  return <div className="skills-group-grid" aria-label="Core skills">
    {groups.map((group) => <section className="skill-group-card" key={group.title}>
      <h3>{group.title}</h3>
      <div className="skill-chips">{group.skills.map((skill) => <button type="button" key={skill.name} className={`skill-chip${active === skill.name ? " is-active" : ""}`} onMouseEnter={() => highlight(skill, true)} onMouseLeave={() => highlight(skill, false)} onFocus={() => highlight(skill, true)} onBlur={() => highlight(skill, false)} aria-label={`${skill.name}, used in ${skill.projects.map((project) => project.title).join(", ")}`} title={`Used in: ${skill.projects.map((project) => project.title).join(", ")}`}>{skill.name}</button>)}</div>
    </section>)}
  </div>;
}
