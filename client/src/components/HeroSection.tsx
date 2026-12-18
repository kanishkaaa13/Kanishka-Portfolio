import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import HeroText from "./HeroText";
import HeroButtons from "./HeroButtons";
import facts from "@/data/facts";

const HeroParticleField = lazy(() => import("./HeroParticleField"));

const featuredProjects = ["medibot", "exoseekers", "knowledge-assistant"]
  .map((id) => facts.projects.find((project) => project.id === id && "featured" in project && project.featured))
  .filter((project) => project !== undefined);

const starDots = Array.from({ length: 120 }, (_, index) => {
  const random = (seed: number) => {
    const value = Math.sin((index + 1) * seed) * 10000;
    return value - Math.floor(value);
  };
  const onLeft = index % 2 === 0;
  return {
    left: `${onLeft ? random(11) * 20 : 80 + random(13) * 20}%`,
    top: `${random(17) * 100}%`,
    width: `${1 + Math.round(random(19))}px`,
    height: `${1 + Math.round(random(23))}px`,
    animationDelay: `${-random(29) * 6}s`,
    animationDuration: `${3 + random(31) * 3}s`,
    opacity: 0.2 + random(37) * 0.7,
  };
});

const floorCurves = Array.from({ length: 17 }, (_, index) => {
  const endX = -180 + index * 85;
  const controlX = 500 + (endX - 500) * 0.42;
  return `M 500 0 C 500 110 ${controlX} 285 ${endX} 450`;
});

function FeaturedThumbnail({ projectId }: { projectId: string }) {
  const gradientId = `thumb-gradient-${projectId}`;
  return <svg className="featured-project-art" viewBox="0 0 157 80" role="img" aria-label={`${projectId} project illustration`} preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#18284e"/><stop offset="1" stopColor="#07101e"/></linearGradient>
      <linearGradient id={`${gradientId}-line`}><stop stopColor="#5872f2"/><stop offset="1" stopColor="#45d0e7"/></linearGradient>
    </defs>
    <rect width="157" height="80" fill={`url(#${gradientId})`} />
    {[16, 36, 56, 76, 96, 116, 136].map((x) => <path key={`x${x}`} d={`M${x} 0V80`} stroke="#a9c4ff" strokeOpacity=".1" />)}
    {[16, 36, 56, 76].map((y) => <path key={`y${y}`} d={`M0 ${y}H157`} stroke="#a9c4ff" strokeOpacity=".1" />)}
    {projectId === "medibot" && <>
      <path d="M15 61L39 49L57 53L77 30L101 38L137 19" fill="none" stroke={`url(#${gradientId}-line)`} strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="15" cy="61" r="3" fill="#58d5e8"/><circle cx="137" cy="19" r="3" fill="#58d5e8"/>
      <rect x="68" y="35" width="18" height="14" rx="3" fill="#6c83e9" stroke="#a9c4ff" strokeOpacity=".75"/>
      <path d="M73 35v-5h8v5M72 50l-3 5m15-5 3 5" fill="none" stroke="#a9c4ff" strokeWidth="1.5"/>
      <circle cx="74" cy="41" r="1" fill="#eaf4ff"/><circle cx="80" cy="41" r="1" fill="#eaf4ff"/>
    </>}
    {projectId === "exoseekers" && <>
      <path d="M8 29C27 26 39 29 51 30C60 31 63 33 67 55C70 66 74 66 78 54C83 34 88 30 101 29C118 27 131 29 149 26" fill="none" stroke={`url(#${gradientId}-line)`} strokeWidth="2.2"/>
      <path d="M8 29C27 26 39 29 51 30C60 31 63 33 67 55C70 66 74 66 78 54C83 34 88 30 101 29C118 27 131 29 149 26V72H8Z" fill="#4565e8" fillOpacity=".12"/>
      <circle cx="72" cy="64" r="2" fill="#65d9e8"/>
    </>}
    {projectId === "knowledge-assistant" && <>
      <path d="M46 26L84 40M46 54L84 40M46 40L84 40" stroke="#6b91e8" strokeOpacity=".75" strokeWidth="1.2"/>
      <path d="M20 20h18l8 8v29H20z" fill="#172b4c" stroke="#70b8dd" strokeWidth="1.3"/><path d="M38 20v9h8M25 36h15M25 41h13M25 46h11" stroke="#9cc8ed" strokeOpacity=".8"/>
      <circle cx="34" cy="40" r="18" fill="none" stroke="#6b91e8" strokeOpacity=".25"/>
      <ellipse cx="112" cy="32" rx="19" ry="7" fill="#20375e" stroke="#52c5df" strokeWidth="1.2"/>
      <path d="M93 32v19c0 4 9 7 19 7s19-3 19-7V32M93 41c0 4 9 7 19 7s19-3 19-7" fill="#122746" stroke="#52c5df" strokeWidth="1.2"/>
      <circle cx="84" cy="40" r="3" fill="#5ed5e4"/>
    </>}
  </svg>;
}

export default function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [motionActive, setMotionActive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setSceneReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    let inView = false;
    const updateMotionState = () => {
      const active = inView && !document.hidden;
      hero.classList.toggle("hero-motion-paused", !active);
      setMotionActive(active);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateMotionState();
    });
    observer.observe(hero);
    document.addEventListener("visibilitychange", updateMotionState);
    updateMotionState();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateMotionState);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = heroRef.current;
    if (!hero) return;
    let frame = 0;
    const updateParallax = () => {
      frame = 0;
      const bounds = hero.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -bounds.top / Math.max(bounds.height, 1)));
      const wave = hero.querySelector<HTMLElement>(".hero-particle-field, .hero-particle-static");
      const text = hero.querySelector<HTMLElement>(".hero-stage");
      if (wave) wave.style.transform = `translate3d(0, ${progress * 18}px, 0)`;
      if (text) {
        text.style.transform = `translate3d(0, ${progress * -22}px, 0)`;
        text.style.opacity = String(1 - progress * 0.35);
      }
    };
    const requestParallax = () => {
      if (!frame) frame = window.requestAnimationFrame(updateParallax);
    };
    window.addEventListener("scroll", requestParallax, { passive: true });
    window.addEventListener("resize", requestParallax, { passive: true });
    requestParallax();
    return () => {
      window.removeEventListener("scroll", requestParallax);
      window.removeEventListener("resize", requestParallax);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [sceneReady]);

  useEffect(() => {
    if (paused || !motionActive || featuredProjects.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActiveProject((value) => (value + 1) % featuredProjects.length), 7000);
    return () => window.clearTimeout(timer);
  }, [activeProject, motionActive, paused]);

  const project = featuredProjects[activeProject];
  if (!project) return null;
  const openProject = () => window.dispatchEvent(new CustomEvent("project-detail-open", { detail: { id: `project-${project.id}` } }));
  const changeProject = (direction: number) => {
    setActiveProject((current) => (current + direction + featuredProjects.length) % featuredProjects.length);
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--cursor-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--cursor-y", `${event.clientY - bounds.top}px`);
    event.currentTarget.classList.add("has-cursor-glow");
  };

  return <div ref={heroRef} className="hero-shell" onPointerMove={handlePointerMove} onPointerLeave={(event) => event.currentTarget.classList.remove("has-cursor-glow")}>
    <div className="hero-backdrop" aria-hidden="true">
      <div className="hero-floor-grid">
        <div className="hero-floor-grid-lines" />
        <svg className="hero-floor-grid-curves" viewBox="0 0 1000 450" preserveAspectRatio="none">
          {floorCurves.map((path, index) => <path key={index} d={path} />)}
        </svg>
      </div>
      <svg className="hero-orbits" viewBox="0 0 1000 756" preserveAspectRatio="none">
        <g className="hero-orbit-rotation">
          <ellipse cx="520" cy="378" rx="355" ry="125" transform="rotate(-8 520 378)" />
          <ellipse className="hero-orbit-inner" cx="520" cy="378" rx="276" ry="92" transform="rotate(-8 520 378)" />
          <circle className="hero-orbit-satellite" cx="870" cy="378" r="2" />
        </g>
      </svg>
    </div>
    <div className="hero-stars" aria-hidden="true">
      {starDots.map((style, index) => <i key={index} style={style} />)}
      <i className="hero-star-large hero-star-one" />
      <i className="hero-star-large hero-star-two" />
      <i className="hero-star-large hero-star-three" />
      <i className="hero-shooting-star" />
    </div>
    {sceneReady ? <Suspense fallback={<div className="hero-particle-static" aria-hidden="true" />}><HeroParticleField /></Suspense> : <div className="hero-particle-static" aria-hidden="true" />}
    <div className="hero-cursor-glow" aria-hidden="true" />
    <div className="hero-stage">
      <div className="hero-front">
        <div className="hero-front-scrim" aria-hidden="true" />
        <motion.div className="hero-front-content" initial="hidden" animate="show" variants={{ hidden: {}, show: {} }}>
          <HeroText />
          <HeroButtons />
        </motion.div>
      </div>
    </div>
    <motion.div
      className={`hero-carousel${paused ? " is-paused" : ""}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut", delay: 0.72 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={project.id} className="featured-project-copy"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 8 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
        >
          <span className="hero-carousel-label">FEATURED PROJECT</span>
          <strong>{project.id === "exoseekers" && "fullTitle" in project ? project.fullTitle : project.title}</strong>
          <div className="featured-project-tags">{("featuredTags" in project && project.featuredTags ? project.featuredTags : project.stack.slice(0, 3)).map((tag) => <span key={tag}>{tag}</span>)}</div>
        </motion.div>
      </AnimatePresence>
      <div className="featured-project-controls" role="group" aria-label="Featured project navigation">
        <button type="button" aria-label="Previous featured project" onClick={() => changeProject(-1)}>←</button>
        <button type="button" aria-label="Next featured project" onClick={() => changeProject(1)}>→</button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.button
          key={project.id}
          type="button"
          className="featured-project-link"
          onClick={openProject}
          aria-label={`View ${project.title} project case study`}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          whileHover={window.matchMedia("(prefers-reduced-motion: reduce)").matches ? undefined : { scale: 1.04 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
        >
          <FeaturedThumbnail projectId={project.id} />
          <span className="featured-project-caption"><span>View Project Case Study</span><span className="featured-caption-arrow" aria-hidden="true">→</span></span>
        </motion.button>
      </AnimatePresence>
      <div className="featured-progress" aria-hidden="true">
        <span key={`${activeProject}-${paused ? "paused" : "running"}`} />
      </div>
    </motion.div>
  </div>;
}
