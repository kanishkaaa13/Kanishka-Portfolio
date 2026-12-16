import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Copy, FileText, Github, Linkedin, Search } from "lucide-react";
import facts from "@/data/facts";

type Action = { id: string; label: string; detail?: string; run: () => void };
const sections = [["Home", "home"], ["About", "about"], ["AI Journey", "ai-journey"], ["Education", "education"], ["Projects", "portfolio"], ["Resume", "resume"], ["Contact", "contact"]] as const;
const validProjects = facts.projects.filter((project) => project.summary !== "TODO_CONFIRM" && (project.status as string) !== "TODO_CONFIRM");

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(true); }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!open) { setQuery(""); return; }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  const actions = useMemo<Action[]>(() => [
    ...sections.map(([label, id]) => ({ id: `section-${id}`, label: `Go to ${label}`, detail: "Section", run: () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }) })),
    ...validProjects.map((project) => ({ id: `project-${project.id}`, label: `Open ${project.title}`, detail: "Project case study", run: () => window.dispatchEvent(new CustomEvent("project-detail-open", { detail: { id: project.id } })) })),
    { id: "copy-email", label: "Copy email address", detail: facts.links.email, run: () => { void navigator.clipboard.writeText(facts.links.email); } },
    { id: "github", label: "Open GitHub", detail: "kanishkaaa13", run: () => window.open(facts.links.github, "_blank", "noopener,noreferrer") },
    { id: "linkedin", label: "Open LinkedIn", detail: "Kanishka Arde", run: () => window.open(facts.links.linkedin, "_blank", "noopener,noreferrer") },
    { id: "resume-pdf", label: "Open resume", detail: "Resume section / PDF", run: () => document.getElementById("resume")?.scrollIntoView({ behavior: "smooth" }) },
  ], []);
  const filtered = actions.filter((action) => `${action.label} ${action.detail ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  if (!open) return null;
  return <div className="command-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
    <div className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={(event) => { if (event.key !== "Tab") return; const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("input,button")); const first = controls[0], last = controls[controls.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }}>
      <div className="command-search"><Search size={18}/><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sections, projects, and actions" aria-label="Search commands"/><kbd>ESC</kbd></div>
      <div className="command-results" role="listbox">{filtered.map((action) => <button type="button" role="option" aria-selected="false" key={action.id} onClick={() => { action.run(); setOpen(false); }}><span className="command-action-icon">{action.id.startsWith("project-") ? <ArrowUpRight size={16}/> : action.id === "copy-email" ? <Copy size={16}/> : action.id === "github" ? <Github size={16}/> : action.id === "linkedin" ? <Linkedin size={16}/> : action.id === "resume-pdf" ? <FileText size={16}/> : <Search size={16}/>}</span><span>{action.label}</span><small>{action.detail}</small></button>)}{!filtered.length && <p className="command-empty">No matching actions</p>}</div>
      <div className="command-hint">Navigate with your keyboard · Press Ctrl+K anytime</div>
    </div>
  </div>;
}
