import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import HeroText from "./HeroText";
import HeroButtons from "./HeroButtons";
import facts from "@/data/facts";

const HeroParticleField = lazy(() => import("./HeroParticleField"));

const featuredProjects = facts.projects.filter((project) => "featured" in project && project.featured);

export default function HeroSection() {
  const [activeProject, setActiveProject] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 768px), (pointer: coarse)").matches) return;
    const timer = window.setTimeout(() => setSceneReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (paused || featuredProjects.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 768px), (pointer: coarse)").matches) return;
    const timer = window.setInterval(() => setActiveProject((value) => (value + 1) % featuredProjects.length), 7000);
    return () => window.clearInterval(timer);
  }, [paused]);
  const step = (direction: number) => setActiveProject((value) => (value + direction + featuredProjects.length) % featuredProjects.length);
  const project = featuredProjects[activeProject];
  if (!project) return null;
  const openProject = () => window.dispatchEvent(new CustomEvent("project-detail-open", { detail: { id: `project-${project.id}` } }));

  return <div className="hero-shell">
    <div className="hero-backdrop" />
    {sceneReady ? <Suspense fallback={<div className="hero-particle-static" aria-hidden="true" />}><HeroParticleField /></Suspense> : <div className="hero-particle-static" aria-hidden="true" />}
    <div className="hero-stars" aria-hidden="true">{Array.from({ length: 80 }, (_, i) => <i key={i} style={{ left: `${(i * 37.7) % 100}%`, top: `${(i * 61.3) % 100}%`, animationDelay: `${(i % 9) * -0.55}s`, opacity: 0.2 + (i % 5) * 0.1 }} />)}</div>
    <div className="hero-stage">
      <div className="hero-front">
        <div className="hero-front-scrim" aria-hidden="true" />
        <motion.div className="hero-front-content" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}>
          <HeroText />
          <HeroButtons />
        </motion.div>
      </div>
    </div>
    <motion.div className="hero-carousel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.54 }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="hero-carousel-controls">
        <div className="hero-carousel-label">Featured Project</div>
        <div className="hero-carousel-arrows"><button type="button" aria-label="Previous project" onClick={() => step(-1)}>←</button><button type="button" aria-label="Next project" onClick={() => step(1)}>→</button></div>
      </div>
      <motion.div key={project.id} className="hero-carousel-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <div className="featured-project-copy"><strong>{project.title}</strong><div className="featured-project-tags">{("featuredTags" in project ? project.featuredTags : project.stack.slice(0, 3)).map((tag) => <span key={tag}>{tag}</span>)}</div></div>
        <button type="button" className="featured-project-link" onClick={openProject}>
          <svg className="featured-project-art" viewBox="0 0 150 90" aria-hidden="true">
            <defs><linearGradient id="art-bg" x2="1" y2="1"><stop stopColor="#18254b"/><stop offset="1" stopColor="#070d19"/></linearGradient><linearGradient id="art-line"><stop stopColor="#6a4fd6"/><stop offset="1" stopColor="#6fe0ff"/></linearGradient></defs>
            <rect width="150" height="90" rx="10" fill="url(#art-bg)" />
            {[20, 42, 64, 86, 108, 130].map((x) => <path key={x} d={`M${x} 0V90`} stroke="#9bbaff" strokeOpacity=".1" />)}{[18, 38, 58, 78].map((y) => <path key={y} d={`M0 ${y}H150`} stroke="#9bbaff" strokeOpacity=".1" />)}
            {project.id === "medibot" ? <><path d="M24 66L50 55 70 61 88 30 122 26" fill="none" stroke="url(#art-line)" strokeWidth="3"/><circle cx="24" cy="66" r="5" fill="#6fe0ff"/><circle cx="122" cy="26" r="5" fill="#6fe0ff"/><rect x="65" y="42" width="15" height="13" rx="3" fill="#7a91ff"/><path d="M69 42v-5h7v5" stroke="#7a91ff" fill="none"/></> : <><path d="M8 25C28 25 35 26 47 28S60 55 75 58 94 41 107 39 126 38 142 37" fill="none" stroke="url(#art-line)" strokeWidth="3"/><path d="M8 25C28 25 35 26 47 28S60 55 75 58 94 41 107 39 126 38 142 37V80H8Z" fill="#4f6df5" fillOpacity=".12"/></>}
          </svg><span className="featured-project-caption">View Project Case Study <span aria-hidden="true">→</span></span>
        </button>
      </motion.div>
    </motion.div>
    <div className="hero-sparkle" aria-hidden="true">✦</div>
  </div>;
}
