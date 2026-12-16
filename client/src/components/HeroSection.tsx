import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import HeroText from "./HeroText";
import HeroButtons from "./HeroButtons";
import HeroPreloader from "./HeroPreloader";
import HeroParticleField from "./HeroParticleField";
import facts from "@/data/facts";

export default function HeroSection() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [showPreloader, setShowPreloader] = useState(true);
  const [cursorPosition, setCursorPosition] = useState({ x: 50, y: 32 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollCue, setShowScrollCue] = useState(true);
  const [activeProject, setActiveProject] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyShown = sessionStorage.getItem("hero-intro-shown") === "true";
    if (reducedMotion || alreadyShown) {
      setShowPreloader(false);
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const nextProgress = Math.min(1, window.scrollY / Math.max(260, window.innerHeight * 0.6));
      setScrollProgress(nextProgress);
      setShowScrollCue(window.scrollY < 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const prefersFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!prefersFinePointer) {
      return;
    }

    const handlePointerMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth) * 100;
      const y = (event.clientY / window.innerHeight) * 100;
      setCursorPosition({ x, y });
    };

    window.addEventListener("mousemove", handlePointerMove);
    return () => window.removeEventListener("mousemove", handlePointerMove);
  }, []);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveProject((value) => (value + 1) % facts.projects.length);
    }, 4000);

    return () => window.clearInterval(interval);
  }, [isPaused]);

  const handleLoaderComplete = () => {
    setIsLoaded(true);
    sessionStorage.setItem("hero-intro-shown", "true");
  };

  const handleCenterpieceMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -5, y: x * 8 });
  };

  const handleCenterpieceLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleCarouselChange = (direction: 1 | -1) => {
    setIsPaused(true);
    setActiveProject((value) => (value + direction + facts.projects.length) % facts.projects.length);
  };

  const featuredProject = facts.projects[activeProject];
  const openFeaturedProject = () => {
    window.dispatchEvent(new CustomEvent("project-detail-open", { detail: { id: featuredProject.id } }));
  };

  return (
    <div className="hero-shell">
      <AnimatePresence>
        {showPreloader && !isLoaded && <HeroPreloader onComplete={handleLoaderComplete} />}
      </AnimatePresence>

      <div className="hero-backdrop" />
      <HeroParticleField />
      <motion.div
        className="hero-radial"
        animate={{ opacity: 0.9, scale: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        style={{
          background: `radial-gradient(circle at ${cursorPosition.x}% ${cursorPosition.y}%, rgba(98, 171, 255, 0.24), transparent 36%)`,
          opacity: isLoaded ? 1 : 0,
        }}
      />
      <motion.div
        className="hero-ghost"
        animate={{
          y: `${-14 + scrollProgress * 42}%`,
          opacity: 1 - scrollProgress * 0.8,
          scale: 1 - scrollProgress * 0.03,
        }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        PORTFOLIO
      </motion.div>

      <div className="hero-stage">
        <div className="hero-front">
          <div className="hero-front-scrim" aria-hidden />
          <HeroText />
          <HeroButtons />
        </div>
      </div>

      <motion.div
        className="hero-centerpiece"
        initial={{ opacity: 0, y: 16, scale: 0.94 }}
        animate={
          isLoaded && scrollProgress > 0.08
            ? { opacity: 1, y: 0, scale: 1, pointerEvents: "auto" as const }
            : { opacity: 0, y: 16, scale: 0.94, pointerEvents: "none" as const }
        }
        transition={{ duration: 0.55, ease: "easeOut" }}
        onMouseMove={handleCenterpieceMove}
        onMouseLeave={handleCenterpieceLeave}
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        <motion.div
          className="hero-orbit"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        />
        <div className="hero-orbit hero-orbit-inner" />
        <div className="hero-core">
          <div className="hero-core-glow" />
          <span>AI</span>
        </div>
      </motion.div>

      <motion.div
        className="hero-carousel"
        initial={{ opacity: 0, y: 16 }}
        animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.55, ease: "easeOut", delay: 0.25 }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="hero-carousel-controls">
          <button type="button" aria-label="Previous project" onClick={() => handleCarouselChange(-1)}>
            ←
          </button>
          <div className="hero-carousel-label">Featured Project</div>
          <button type="button" aria-label="Next project" onClick={() => handleCarouselChange(1)}>
            →
          </button>
        </div>
        <motion.div
          key={featuredProject.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="hero-carousel-title"
        >
          <div className="featured-project-copy">
            {featuredProject.status && <span className="featured-project-status">{featuredProject.status}</span>}
            <strong>{featuredProject.name}</strong>
            <span className="featured-project-description">{featuredProject.description}</span>
            <div className="featured-project-tags">
              {featuredProject.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
          </div>
          <button type="button" className="featured-project-link" onClick={openFeaturedProject}>
            View Project Case Study <span aria-hidden="true">→</span>
          </button>
        </motion.div>
      </motion.div>

      <motion.div
        className="hero-scroll-cue"
        initial={{ opacity: 1 }}
        animate={{ opacity: showScrollCue ? 1 : 0, y: showScrollCue ? [0, 6, 0] : 0 }}
        transition={{ duration: 0.4, ease: "easeOut", repeat: showScrollCue ? Infinity : 0 }}
      >
        <span />
      </motion.div>
    </div>
  );
}
