import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Code2, ExternalLink, Github, X } from "lucide-react";
import facts from "@/data/facts";

type Project = { id: string; title: string; summary: string; status: string; category: readonly string[]; stack: readonly string[]; result?: string; statusNote?: string; problem?: string; approach?: string; architectureFlow?: readonly string[]; github?: string };
const projects = (facts.projects as readonly Project[]).filter((project) => project.summary !== "TODO_CONFIRM");
const categoryOrder = ["AI-ML", "Robotics-IoT", "Web", "Hackathon"];
const filters = ["All", ...categoryOrder.filter((category) => projects.some((project) => project.category.includes(category as (typeof project.category)[number])))];

function statusTone(status: string) {
  if (status.startsWith("Completed")) return "completed";
  if (status === "In development") return "development";
  if (status === "Simulation stage") return "simulation";
  if (status === "Hackathon submission") return "hackathon";
  return "default";
}

function isRealUrl(value: unknown): value is string {
  if (typeof value !== "string" || (value as string) === "TODO_CONFIRM") return false;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

function PipelineDiagram({ steps }: { steps: readonly string[] }) {
  const width = Math.max(600, steps.length * 168);
  const stepWidth = Math.min(150, width / steps.length - 14);
  return <div className="case-flow-scroll"><svg className="case-flow-svg" viewBox={`0 0 ${width} 100`} role="img" aria-label={`Project architecture: ${steps.join(" then ")}`}>
    <defs><linearGradient id="case-flow-gradient"><stop stopColor="#4f6df5"/><stop offset="1" stopColor="#3cc4e8"/></linearGradient><marker id="case-flow-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill="#6f9bff"/></marker></defs>
    {steps.map((step, index) => {
      const x = 8 + index * (width / steps.length);
      const boxX = x + (width / steps.length - stepWidth) / 2;
      return <g key={`${step}-${index}`}><rect x={boxX} y="26" width={stepWidth} height="46" rx="10" fill="rgba(79,109,245,.09)" stroke="rgba(125,160,255,.35)"/><text x={boxX + stepWidth / 2} y="53" textAnchor="middle" fill="#dfe8ff" fontSize="12" fontFamily="Inter, sans-serif">{step.length > 20 ? `${step.slice(0, 19)}…` : step}</text>{index < steps.length - 1 && <path d={`M${boxX + stepWidth + 4} 49H${boxX + width / steps.length - 4}`} stroke="url(#case-flow-gradient)" strokeWidth="2" markerEnd="url(#case-flow-arrow)"/>}</g>;
    })}
  </svg></div>;
}

function CaseStudyModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = previousOverflow; previousFocus?.focus?.(); };
  }, [onClose]);

  const result = project.result && project.result !== "TODO_CONFIRM" ? project.result : null;
  const note = project.statusNote && project.statusNote !== "TODO_CONFIRM" ? project.statusNote : null;
  const github = isRealUrl(project.github) ? project.github : null;
  const flow = project.architectureFlow;

  return <motion.div className="case-modal-scrim" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.div ref={dialogRef} className="case-modal" role="dialog" aria-modal="true" aria-labelledby={`case-title-${project.id}`} initial={{ opacity: 0, y: 18, scale: .99 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}>
      <button ref={closeRef} className="case-modal-close" type="button" onClick={onClose} aria-label="Close case study"><X size={19}/></button>
      <div className="case-modal-header">{project.status !== "TODO_CONFIRM" && <span className="case-modal-eyebrow">Case study · {project.status}</span>}<h2 id={`case-title-${project.id}`}>{project.title}</h2></div>
      <div className="case-placeholder" role="img" aria-label="Screenshot coming soon"><span>Screenshot coming soon</span><small>Replace this frame with a project screenshot</small></div>
      <section className="case-section"><h3>Overview</h3><p>{project.summary}</p></section>
      {project.problem && <section className="case-section"><h3>Problem</h3><p>{project.problem}</p></section>}
      {project.approach && <section className="case-section"><h3>Approach</h3><p>{project.approach}</p></section>}
      {flow && flow.length > 1 && <section className="case-section"><h3>Architecture</h3><PipelineDiagram steps={flow}/></section>}
      <section className="case-section"><h3>Tech stack</h3><div className="case-stack">{project.stack.filter((tech) => tech !== "TODO_CONFIRM").map((tech) => <span key={tech}><Code2 size={12}/>{tech}</span>)}</div></section>
      {result && <section className="case-section"><h3>Result</h3><p>{result}</p></section>}
      <section className="case-section"><h3>Status</h3><p>{project.status}{note ? ` · ${note}` : ""}</p></section>
      {github && <section className="case-section"><h3>Links</h3><div className="case-links"><a href={github} target="_blank" rel="noreferrer"><Github size={15}/> GitHub <ExternalLink size={13}/></a></div></section>}
    </motion.div>
  </motion.div>;
}

export default function ProjectsSection() {
  const [filter, setFilter] = useState("All");
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [tilts, setTilts] = useState<Record<string, { x: number; y: number }>>({});
  const shown = filter === "All" ? projects : projects.filter((project) => project.category.includes(filter as (typeof project.category)[number]));
  const closeModal = useCallback(() => setActiveProject(null), []);
  useEffect(() => {
    const openFromEvent = (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id?.replace(/^project-/, "");
      const project = projects.find((item) => item.id === id);
      if (project) setActiveProject(project);
    };
    window.addEventListener("project-detail-open", openFromEvent);
    return () => window.removeEventListener("project-detail-open", openFromEvent);
  }, []);
  const resetTilt = (id: string) => setTilts((current) => ({ ...current, [id]: { x: 0, y: 0 } }));
  const tilt = (id: string, event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - .5;
    const ny = (event.clientY - rect.top) / rect.height - .5;
    setTilts((current) => ({ ...current, [id]: { x: -ny * 12, y: nx * 12 } }));
  };

  return <div className="projects-app">
    <div className="project-filters" role="group" aria-label="Filter projects">{filters.map((item) => <button type="button" key={item} className={`project-filter${filter === item ? " active" : ""}`} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <motion.div className="projects-data-grid" layout>
      <AnimatePresence mode="popLayout" initial={false}>
        {shown.map((project, index) => {
          const github = isRealUrl(project.github) ? project.github : null;
          const result = project.result && project.result !== "TODO_CONFIRM" ? project.result : null;
          return <motion.article key={project.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .97 }} transition={{ duration: .28 }} className="project-data-card" onMouseMove={(event) => tilt(project.id, event)} onMouseLeave={() => resetTilt(project.id)} style={{ rotateX: tilts[project.id]?.x ?? 0, rotateY: tilts[project.id]?.y ?? 0, transformPerspective: 900 }}>
            <div className="project-data-top"><span className="project-index">{String(index + 1).padStart(2, "0")}</span>{project.status !== "TODO_CONFIRM" && <span className={`project-status ${statusTone(project.status)}`}>{project.status}</span>}</div>
            <h3>{project.title}</h3><p className="project-data-summary">{project.summary}</p>
            {result && <p className="project-result">{result}</p>}
            <div className="project-data-stack">{project.stack.filter((tech) => tech !== "TODO_CONFIRM").map((tech) => <span key={tech}><Code2 size={12}/>{tech}</span>)}</div>
            <div className="project-card-actions"><button type="button" className="project-case-button" onClick={() => setActiveProject(project)}>Case Study <ExternalLink size={14}/></button>{github && <a className="project-github-button" href={github} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`}><Github size={17}/></a>}</div>
          </motion.article>;
        })}
      </AnimatePresence>
    </motion.div>
    <AnimatePresence>{activeProject && <CaseStudyModal project={activeProject} onClose={closeModal}/>}</AnimatePresence>
  </div>;
}
