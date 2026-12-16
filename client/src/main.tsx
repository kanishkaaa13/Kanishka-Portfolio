import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import HeroSection from "./components/HeroSection";
import SkillsCloud from "./components/SkillsCloud";
import AITimeline from "./components/AITimeline";
import ProjectsSection from "./components/ProjectsSection";
import AnimatedStats from "./components/AnimatedStats";
import EducationSection from "./components/EducationSection";
import ResumeSection from "./components/ResumeSection";
import CertificationsSection from "./components/CertificationsSection";
import ContactSection from "./components/ContactSection";
import FooterSection from "./components/FooterSection";
import CommandPalette from "./components/CommandPalette";
import LiveProfileStats from "./components/LiveProfileStats";
import AskKanishka from "./components/AskKanishka";
import { initSmoothScroll } from "./lib/animations";
import "./index.css";

const lowMotion = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 768px), (pointer: coarse)").matches;
function mount(root: HTMLElement, Component: React.ComponentType) {
  createRoot(root).render(<MotionConfig reducedMotion={lowMotion ? "always" : "user"}><Component /></MotionConfig>);
}

function initSectionMotion() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
  const nav = document.getElementById("navbar");
  if (!prefersReduced && !isMobile) {
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>("section:not(#home) > *"));
    revealItems.forEach((element, index) => {
      element.classList.add("section-reveal");
      element.style.setProperty("--reveal-delay", `${(index % 8) * 80}ms`);
    });
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("section-revealed");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach((element) => observer.observe(element));
  }
  if (!nav || prefersReduced) return;
  let lastY = window.scrollY;
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const currentY = window.scrollY;
      if (currentY < 80) nav.classList.remove("nav-hidden");
      else if (currentY > lastY + 4) nav.classList.add("nav-hidden");
      else if (currentY < lastY - 4) nav.classList.remove("nav-hidden");
      lastY = currentY;
      ticking = false;
    });
  }, { passive: true });
}

// Initialize Lenis smooth scrolling & GSAP ScrollTrigger integration
initSmoothScroll();

// 1. Mount 3D Curved Gallery & Hero Text Coordinator

const galleryRoot = document.getElementById("hero-gallery-root");
if (galleryRoot) {
  mount(galleryRoot, HeroSection);
}

// 3. Mount Skills Cloud
const skillsRoot = document.getElementById("skills-cloud-root");
if (skillsRoot) {
  mount(skillsRoot, SkillsCloud);
}

// 4. Mount AI Journey Timeline
const timelineRoot = document.getElementById("ai-timeline-root");
if (timelineRoot) {
  mount(timelineRoot, AITimeline);
}

// 6. Mount the data-driven project grid and case study modal
const projectsRoot = document.getElementById("projects-app-root");
if (projectsRoot) {
  mount(projectsRoot, ProjectsSection);
}

// 7. Mount Animated Stats
const statsRoot = document.getElementById("animated-stats-root");
if (statsRoot) {
  mount(statsRoot, AnimatedStats);
}

const sections: [string, React.ComponentType][] = [
  ["education-app-root", EducationSection],
  ["resume-app-root", ResumeSection],
  ["certifications-app-root", CertificationsSection],
  ["contact-app-root", ContactSection],
  ["footer-app-root", FooterSection],
  ["command-palette-root", CommandPalette],
  ["live-profile-stats-root", LiveProfileStats],
  ["ask-kanishka-root", AskKanishka],
];
sections.forEach(([id, Component]) => {
  const root = document.getElementById(id);
  if (root) mount(root, Component);
});

window.setTimeout(initSectionMotion, 0);

// 8. Wire project card clicks and keyboard activation to open detail modal
document.querySelectorAll(".project-card[id]").forEach((card) => {
  const openDetail = () => {
    window.dispatchEvent(
      new CustomEvent("project-detail-open", { detail: { id: card.id } })
    );
  };

  card.addEventListener("click", openDetail);
  card.addEventListener("keydown", (event) => {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.key === "Enter" || keyboardEvent.key === " ") {
      event.preventDefault();
      openDetail();
    }
  });
});
