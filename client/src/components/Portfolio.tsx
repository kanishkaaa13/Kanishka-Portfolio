import { lazy, Suspense, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Copy, ExternalLink, Github, Linkedin, Mail, Menu, Sparkles, X } from "lucide-react";
import facts from "@/data/facts";

const ParticleField = lazy(() => import("./HeroParticleField"));

type RoleLens = "ai" | "hardware";

function isRealUrl(value: unknown): value is string {
  return typeof value === "string" && value !== "TODO_CONFIRM" && /^https?:\/\//.test(value);
}

function statusClass(status: string) {
  if (status === "Completed") return "completed";
  if (status === "Deployed") return "deployed";
  if (status.startsWith("Simulation")) return "simulation";
  if (status === "Design stage") return "design";
  if (status === "Hackathon submission") return "hackathon";
  return "other";
}

export default function Portfolio() {
  const [role, setRole] = useState<RoleLens>(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem("portfolio-role") : null;
    return saved === "hardware" ? "hardware" : "ai";
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<(typeof facts.projects)[number] | null>(null);
  const [copied, setCopied] = useState(false);
  const [formStatus, setFormStatus] = useState<"idle" | "success" | "error">("idle");
  const [expandedJourney, setExpandedJourney] = useState<number | null>(null);
  const [highlightSkill, setHighlightSkill] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.localStorage.setItem("portfolio-role", role);
  }, [role]);

  useEffect(() => {
    const onScroll = () => {
      document.documentElement.style.setProperty("--scroll-progress", `${Math.min(100, window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100)}%`);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setFeaturedIndex((value) => (value + 1) % 3), 7000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedProject(null);
      if (event.key === "Tab" && dialogRef.current) {
        const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])"));
        if (!items.length) return;
        if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
        else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; previous?.focus(); };
  }, [selectedProject]);

  const featuredIds = ["medibot", "exoseekers", "knowledge-assistant"];
  const featuredProjects = featuredIds.map((id) => facts.projects.find((project) => project.id === id)!).filter(Boolean);
  const featured = featuredProjects[featuredIndex % featuredProjects.length];

  const orderedProjects = useMemo(() => {
    const aiIds = ["knowledge-assistant", "exoseekers", "forest-fire", "agrovision", "medibot", "robobrush"];
    const hardwareIds = ["medibot", "robobrush", "forest-fire", "exoseekers", "knowledge-assistant", "agrovision"];
    const order = role === "ai" ? aiIds : hardwareIds;
    return [...facts.projects].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }, [role]);

  const filteredProjects = filter === "All"
    ? orderedProjects
    : orderedProjects.filter((project) => project.categories.includes(filter));

  const orderedSkills = useMemo(() => {
    const skills = [...facts.skills];
    if (role === "hardware") return skills.sort((a, b) => (b.role === "hardware" ? 1 : b.role === "both" ? 0 : -1) - (a.role === "hardware" ? 1 : a.role === "both" ? 0 : -1));
    return skills.sort((a, b) => (b.role === "ai" ? 1 : b.role === "both" ? 0 : -1) - (a.role === "ai" ? 1 : a.role === "both" ? 0 : -1));
  }, [role]);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(facts.profile.email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const submitForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormStatus("success");
  };

  const tilt = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
  };
  const resetTilt = (event: MouseEvent<HTMLElement>) => { event.currentTarget.style.transform = ""; };

  const navLinks = [
    ["home", "Home"], ["about", "About"], ["education", "Education"],
    ["projects", "Projects"], ["resume", "Resume"], ["certifications", "Certifications"], ["contact", "Contact"],
  ] as const;

  return (
    <div className="portfolio-app">
      <div className="scroll-progress" aria-hidden="true" />
      <nav className="site-nav" id="navbar">
        <a className="nav-name" href="#home">{facts.profile.name}</a>
        <div className="nav-links">
          {navLinks.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
        <div className="nav-actions">
          <a href="#contact" className="nav-contact">Get in Touch</a>
          <a href={facts.profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17} /></a>
          <a href={facts.profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a>
          <button className="menu-button" type="button" aria-expanded={mobileOpen} aria-label="Toggle navigation" onClick={() => setMobileOpen((value) => !value)}>
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {mobileOpen && <motion.div className="mobile-nav" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {navLinks.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMobileOpen(false)}>{label}</a>)}
          </motion.div>}
        </AnimatePresence>
      </nav>

      <main>
        <section id="home" className="hero-section">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-stars" aria-hidden="true">{Array.from({ length: 80 }, (_, index) => <i key={index} style={{ left: `${(index * 37.7) % 100}%`, top: `${(index * 61.3) % 70}%`, animationDelay: `${(index % 9) * -0.5}s` }} />)}</div>
          <Suspense fallback={<div className="hero-particle-fallback" />}><ParticleField /></Suspense>
          <div className="hero-vignette" aria-hidden="true" />
          <motion.div className="hero-content" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}>
            <motion.p className="hero-eyebrow" variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}>{facts.profile.heroEyebrow}</motion.p>
            <motion.h1 variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>KANISHKA ARDE</motion.h1>
            <motion.p className="hero-subtitle" variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}>{facts.profile.heroSubtitle}</motion.p>
            <motion.p className="hero-line" variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}>{facts.profile.heroLine}</motion.p>
            <motion.div className="hero-buttons" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}>
              <motion.a href="#projects" className="button primary" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>Explore Projects <ArrowRight size={16} /></motion.a>
              <motion.a href="#resume" className="button outline" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>View Resume <ArrowDown size={16} /></motion.a>
              <motion.a href={facts.profile.github} target="_blank" rel="noreferrer" className="icon-button" aria-label="GitHub" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}><Github size={18} /></motion.a>
              <motion.a href={facts.profile.linkedin} target="_blank" rel="noreferrer" className="icon-button" aria-label="LinkedIn" variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}><Linkedin size={18} /></motion.a>
            </motion.div>
            <motion.div className="role-toggle" variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} aria-label="Role lens">
              <button type="button" className={role === "ai" ? "active" : ""} onClick={() => setRole("ai")}>AI / GenAI</button>
              <button type="button" className={role === "hardware" ? "active" : ""} onClick={() => setRole("hardware")}>Hardware & Embedded</button>
            </motion.div>
          </motion.div>
          {featured && <motion.div className="featured-bar" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
            <div className="featured-label"><span>FEATURED PROJECT</span><strong>{featured.title}</strong></div>
            <div className="featured-tags">{(featured.featuredTags ?? []).map((tag) => <span key={tag}>{tag}</span>)}</div>
            <button type="button" className="featured-link" onClick={() => setSelectedProject(featured)}>
              <span className="featured-art"><Sparkles size={18} /></span>
              <span>View Project Case Study <ArrowRight size={14} /></span>
            </button>
            <div className="featured-arrows">
              <button type="button" aria-label="Previous featured project" onClick={() => setFeaturedIndex((value) => (value + 2) % 3)}><ArrowLeft size={16} /></button>
              <button type="button" aria-label="Next featured project" onClick={() => setFeaturedIndex((value) => (value + 1) % 3)}><ArrowRight size={16} /></button>
            </div>
          </motion.div>}
          <Sparkles className="hero-sparkle" size={18} />
        </section>

        <section id="about" className="section about-section">
          <div className="section-heading"><p>ABOUT</p><h2>At the intersection of circuits &amp; code</h2></div>
          <div className="about-grid">
            <div className="portrait-card">
              <img src="/assets/kanishka-portrait.jpg" alt={`Portrait of ${facts.profile.name}`} loading="lazy" />
              <span>{facts.profile.location}</span>
            </div>
            <div className="about-copy">
              <p>{role === "ai" ? facts.profile.summaryAI : facts.profile.summaryHardware}</p>
              <blockquote>"I thrive at the intersection of circuits and code"</blockquote>
              <div className="building-chip"><span /> Currently building: MediBot (hardware phase next semester)</div>
            </div>
          </div>
          <div className="stats-grid">
            <div><strong>{facts.projects.length}</strong><span>Projects</span></div>
            <div><strong>{facts.hackathons.length}</strong><span>Hackathons</span></div>
            <div><strong>{facts.certifications.length}</strong><span>Certifications</span></div>
          </div>
          <div className="skills-grid">
            {orderedSkills.map((group) => (
              <article className="skill-card" key={group.name}>
                <h3>{group.name}</h3>
                <div>{group.items.map((skill) => <button type="button" key={skill} className={highlightSkill === skill ? "highlighted" : ""} onMouseEnter={() => setHighlightSkill(skill)} onMouseLeave={() => setHighlightSkill(null)}>{skill}</button>)}</div>
              </article>
            ))}
          </div>
        </section>

        <section id="journey" className="section journey-section">
          <div className="section-heading"><p>JOURNEY</p><h2>From Circuits to Intelligence</h2></div>
          <div className="timeline">
            {facts.journey.map((item, index) => (
              <button type="button" className={`timeline-item${expandedJourney === index ? " expanded" : ""}`} key={`${item.year}-${index}`} onClick={() => setExpandedJourney(expandedJourney === index ? null : index)} aria-expanded={expandedJourney === index}>
                <span className="timeline-dot" /><strong>{item.year}</strong><span>{item.text}</span>
              </button>
            ))}
          </div>
        </section>

        <section id="education" className="section">
          <div className="section-heading"><p>EDUCATION</p><h2>Academic Foundation</h2></div>
          {facts.education.map((item) => (
            <article className="education-card" key={item.degree}>
              <div className="education-accent" />
              <div><p>{item.period}</p><h3>{item.degree}</h3><span>{item.institute}</span></div>
              <strong>CGPA {item.cgpa}</strong>
            </article>
          ))}
        </section>

        <section id="projects" className="section projects-section">
          <div className="section-heading"><p>PORTFOLIO</p><h2>Selected Projects</h2></div>
          <div className="project-filters">
            {["All", "AI-ML", "Robotics-IoT", "Web", "Hackathon"].map((item) => <button type="button" key={item} className={filter === item ? "active" : ""} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
          </div>
          <motion.div className="project-grid" layout>
            {filteredProjects.map((project, index) => (
              <motion.article layout className="project-card" key={project.id} onMouseMove={tilt} onMouseLeave={resetTilt}>
                <div className="project-card-top"><span>{String(index + 1).padStart(2, "0")}</span><span className={`status ${statusClass(project.status)}`}>{project.status}{project.statusNote ? ` · ${project.statusNote}` : ""}</span></div>
                <h3>{project.fullTitle || project.title}</h3>
                <p>{project.summary}</p>
                <ul>{project.bullets.slice(0, 2).map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                <div className="project-stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
                <div className="project-actions">
                  <button type="button" onClick={() => setSelectedProject(project)}>Case Study <ArrowRight size={14} /></button>
                  {isRealUrl(project.github) && <a href={project.github} target="_blank" rel="noreferrer" aria-label={`${project.title} GitHub`}><Github size={16} /></a>}
                </div>
              </motion.article>
            ))}
          </motion.div>
        </section>

        <section id="resume" className="section resume-section">
          <div className="section-heading"><p>RESUME</p><h2>Experience &amp; Work</h2></div>
          <div className="resume-layout">
            <div className="experience-card">
              {facts.experience.map((item) => (
                <article key={item.title}>
                  <p>{item.dates}</p><h3>{item.title}</h3><h4>{item.org}</h4>
                  <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                </article>
              ))}
            </div>
            <aside className="resume-downloads">
              <h3>Download Resume</h3>
              <button type="button" disabled>AI / GenAI Resume <span>Available soon</span></button>
              <button type="button" disabled>Hardware Resume <span>Available soon</span></button>
              <small>PDF resumes are not added yet.</small>
            </aside>
          </div>
        </section>

        <section id="certifications" className="section">
          <div className="section-heading"><p>CERTIFICATIONS</p><h2>Credentials</h2></div>
          <div className="cert-grid">
            {facts.certifications.filter((item) => isRealUrl(item.credentialUrl)).map((item) => (
              <a className="cert-card" href={item.credentialUrl} target="_blank" rel="noreferrer" key={item.name}><span>{item.year}</span><h3>{item.name}</h3><ExternalLink size={16} /></a>
            ))}
            {facts.certifications.every((item) => !isRealUrl(item.credentialUrl)) && (
              <p className="hidden-cards-note">Certification cards are hidden until credential links are confirmed.</p>
            )}
          </div>
        </section>

        <section id="contact" className="section contact-section">
          <div className="section-heading"><p>CONTACT</p><h2>Let&apos;s build something</h2></div>
          <div className="contact-grid">
            <div className="contact-card"><Mail size={20} /><span>Email</span><strong>{facts.profile.email}</strong><button type="button" onClick={copyEmail}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy"}</button></div>
            <a className="contact-card" href={facts.profile.github} target="_blank" rel="noreferrer"><Github size={20} /><span>GitHub</span><strong>kanishkaaa13</strong></a>
            <a className="contact-card" href={facts.profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={20} /><span>LinkedIn</span><strong>Kanishka Arde</strong></a>
            <a className="contact-card" href={facts.profile.leetcodeUrl} target="_blank" rel="noreferrer"><span className="leetcode-mark">LC</span><span>LeetCode</span><strong>{facts.profile.leetcode}</strong></a>
            <div className="contact-card"><span className="pin-mark">●</span><span>Location</span><strong>{facts.profile.location}</strong></div>
          </div>
          <form className="contact-form" onSubmit={submitForm}>
            <div><label htmlFor="name">Name</label><input id="name" name="name" required /></div>
            <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required /></div>
            <div className="form-message"><label htmlFor="message">Message</label><textarea id="message" name="message" required /></div>
            <input className="honeypot" name="company" tabIndex={-1} autoComplete="off" aria-label="Leave this field empty" />
            <button type="submit">Send Message <ArrowRight size={16} /></button>
            {formStatus === "success" && <p className="form-success">Message form is ready for a Formspree or EmailJS endpoint. Paste the endpoint key in the source before enabling delivery.</p>}
          </form>
        </section>
      </main>

      <footer>
        <a className="nav-name" href="#home">{facts.profile.name}</a>
        <div><a href={facts.profile.github} target="_blank" rel="noreferrer">GitHub</a><a href={facts.profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={`mailto:${facts.profile.email}`}>Email</a></div>
        <a className="back-top" href="#home" aria-label="Back to top"><ArrowUp size={17} /></a>
      </footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null); }}>
            <motion.div ref={dialogRef} className="project-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, scale: 0.98 }}>
              <button className="modal-close" type="button" aria-label="Close case study" onClick={() => setSelectedProject(null)}><X size={18} /></button>
              <p className="modal-eyebrow">CASE STUDY · {selectedProject.status}</p>
              <h2 id="modal-title">{selectedProject.fullTitle || selectedProject.title}</h2>
              <div className="modal-placeholder">Screenshot coming soon</div>
              <h3>Overview</h3><p>{selectedProject.summary}</p>
              <h3>What I built</h3><ul>{selectedProject.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
              <h3>Architecture</h3>
              <div className="architecture-flow">{selectedProject.architectureFlow.map((step, index) => <div key={step}><span>{step}</span>{index < selectedProject.architectureFlow.length - 1 && <ArrowRight size={14} />}</div>)}</div>
              <h3>Tech stack</h3><div className="modal-stack">{selectedProject.stack.map((item) => <span key={item}>{item}</span>)}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
