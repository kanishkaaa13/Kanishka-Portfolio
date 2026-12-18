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
  const revealItems = new WeakSet<HTMLElement>();
  const observer = !prefersReduced && !isMobile && "IntersectionObserver" in window
    ? new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target as HTMLElement, currentObserver);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" })
    : null;

  function reveal(element: HTMLElement, currentObserver = observer) {
    element.classList.add("section-revealed");
    currentObserver?.unobserve(element);
  }

  function observeRevealItems() {
    const elements = document.querySelectorAll<HTMLElement>(
      "section:not(#home) > *, section:not(#home) .reveal, section:not(#home) .reveal-left, section:not(#home) .reveal-right, section:not(#home) .reveal-scale"
    );
    elements.forEach((element, index) => {
      if (revealItems.has(element)) return;
      revealItems.add(element);
      element.classList.add("section-reveal");
      element.style.setProperty("--reveal-delay", `${(index % 8) * 80}ms`);

      if (!observer) {
        reveal(element);
        return;
      }

      const bounds = element.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) {
        reveal(element);
        return;
      }

      observer.observe(element);
      window.setTimeout(() => reveal(element), 1500);
    });
  }

  observeRevealItems();
  const layoutObserver = new MutationObserver(() => observeRevealItems());
  layoutObserver.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("pagehide", () => {
    layoutObserver.disconnect();
    observer?.disconnect();
  }, { once: true });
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

requestAnimationFrame(() => requestAnimationFrame(initSectionMotion));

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
