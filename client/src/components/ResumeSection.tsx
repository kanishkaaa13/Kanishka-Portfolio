import { useEffect, useMemo, useState } from "react";
import { Download, Github, Linkedin, MapPin, Mail, Code2 } from "lucide-react";
import facts from "@/data/facts";

type PortfolioProject = { id: string; title: string; summary: string; status: string; stack: readonly string[] };
type ExperienceEntry = { title: string; org: string; dates: string; bullets: readonly string[] };
const visibleProjects = (facts.projects as readonly PortfolioProject[]).filter((project) => project.summary !== "TODO_CONFIRM");
const experienceEntries = facts.experience as readonly ExperienceEntry[];
const tabs = [...(experienceEntries.length ? ["Experience"] : []), "Projects", "Hackathons", "Skills"];

function isTodo(value: unknown): boolean { return value === "TODO_CONFIRM" || value == null || value === ""; }

export default function ResumeSection() {
  const [tab, setTab] = useState(tabs[0] ?? "Projects");
  const [resumeExists, setResumeExists] = useState({ ai: false, hardware: false });
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(facts.resume.ai, { method: "HEAD" }).then((response) => response.ok).catch(() => false),
      fetch(facts.resume.hardware, { method: "HEAD" }).then((response) => response.ok).catch(() => false),
    ]).then(([ai, hardware]) => { if (!cancelled) setResumeExists({ ai, hardware }); });
    return () => { cancelled = true; };
  }, []);
  const skills = useMemo(() => Array.from(new Set(visibleProjects.flatMap((project) => project.stack.filter((skill) => !isTodo(skill))))), []);

  return <section id="resume" className="content-section resume-section">
    <div className="section-eyebrow">Resume</div><h2 className="section-heading">Experience &amp; <em>Skills</em></h2>
    <div className="resume-layout">
      <aside className="resume-contact-card"><h3>Contact</h3>
        <a href={`mailto:${facts.links.email}`}><Mail size={16}/><span><small>Email</small>{facts.links.email}</span></a>
        <div><MapPin size={16}/><span><small>Location</small>{facts.links.location}</span></div>
        <a href={facts.links.github} target="_blank" rel="noreferrer"><Github size={16}/><span><small>GitHub</small>{new URL(facts.links.github).hostname}/{facts.links.github.split("/").at(-1)}</span></a>
        <a href={facts.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/><span><small>LinkedIn</small>Kanishka Arde</span></a>
        <a href={`https://leetcode.com/u/${facts.links.leetcode}/`} target="_blank" rel="noreferrer"><Code2 size={16}/><span><small>LeetCode</small>{facts.links.leetcode}</span></a>
      </aside>
      <div className="resume-main">
        <div className="resume-tabs" role="tablist" aria-label="Resume sections">{tabs.map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</div>
        <div className="resume-tab-content" role="tabpanel">
          {tab === "Experience" && experienceEntries.length > 0 && <div className="resume-entry-list">{experienceEntries.map((entry, index) => <article key={index} className="resume-entry-card"><strong>{entry.title}</strong><span>{entry.org}</span><small>{entry.dates}</small><ul>{entry.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></article>)}</div>}
          {tab === "Projects" && <div className="resume-entry-list">{visibleProjects.map((project) => <article key={project.id} className="resume-entry-card"><strong>{project.title}</strong>{project.status !== "TODO_CONFIRM" && <span>{project.status}</span>}<p>{project.summary}</p></article>)}</div>}
          {tab === "Hackathons" && <div className="resume-entry-list">{facts.hackathons.map((hackathon) => <article key={hackathon.name} className="resume-entry-card"><strong>{hackathon.name}</strong><span>{isTodo(hackathon.result) ? hackathon.role || "Participant" : hackathon.result}</span></article>)}</div>}
          {tab === "Skills" && <div className="resume-skills">{skills.map((skill) => <span key={skill}><Code2 size={13}/>{skill}</span>)}</div>}
        </div>
        <div className="resume-download-row">
          <button className="resume-download" type="button" disabled={!resumeExists.ai} title={resumeExists.ai ? "Download AI / GenAI resume" : "Add Kanishka_Arde_AI_GenAI.pdf to /public to enable this download"} onClick={() => { window.location.href = facts.resume.ai; }}><Download size={16}/>AI / GenAI Resume</button>
          <button className="resume-download" type="button" disabled={!resumeExists.hardware} title={resumeExists.hardware ? "Download Hardware resume" : "Add Kanishka_Arde_Hardware.pdf to /public to enable this download"} onClick={() => { window.location.href = facts.resume.hardware; }}><Download size={16}/>Hardware Resume</button>
        </div>
      </div>
    </div>
  </section>;
}
