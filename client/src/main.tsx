import { createRoot } from "react-dom/client";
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
import { initSmoothScroll } from "./lib/animations";
import "./index.css";

// Initialize Lenis smooth scrolling & GSAP ScrollTrigger integration
initSmoothScroll();

// 1. Mount 3D Curved Gallery & Hero Text Coordinator

const galleryRoot = document.getElementById("hero-gallery-root");
if (galleryRoot) {
  createRoot(galleryRoot).render(<HeroSection />);
}

// 3. Mount Skills Cloud
const skillsRoot = document.getElementById("skills-cloud-root");
if (skillsRoot) {
  createRoot(skillsRoot).render(<SkillsCloud />);
}

// 4. Mount AI Journey Timeline
const timelineRoot = document.getElementById("ai-timeline-root");
if (timelineRoot) {
  createRoot(timelineRoot).render(<AITimeline />);
}

// 6. Mount the data-driven project grid and case study modal
const projectsRoot = document.getElementById("projects-app-root");
if (projectsRoot) {
  createRoot(projectsRoot).render(<ProjectsSection />);
}

// 7. Mount Animated Stats
const statsRoot = document.getElementById("animated-stats-root");
if (statsRoot) {
  createRoot(statsRoot).render(<AnimatedStats />);
}

const sections: [string, React.ComponentType][] = [
  ["education-app-root", EducationSection],
  ["resume-app-root", ResumeSection],
  ["certifications-app-root", CertificationsSection],
  ["contact-app-root", ContactSection],
  ["footer-app-root", FooterSection],
];
sections.forEach(([id, Component]) => {
  const root = document.getElementById(id);
  if (root) createRoot(root).render(<Component />);
});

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
