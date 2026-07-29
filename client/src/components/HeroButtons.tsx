import * as React from "react";
import { motion } from "framer-motion";

function GlassButton({ children, href, onClick, title }: any) {
  return (
    <motion.a
      href={href}
      onClick={onClick}
      className="glass-btn"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 350, damping: 22 }}
      title={title}
    >
      <span className="glass-inner">{children}</span>
    </motion.a>
  );
}

export default function HeroButtons() {
  return (
    <div className="hero-buttons">
      <GlassButton href="#portfolio" title="Explore Projects">Explore Projects</GlassButton>
      <GlassButton href="/assets/Kanishka_Resume.pdf" title="Resume">Resume</GlassButton>
      <GlassButton href="https://github.com/kanishkaaa13" title="GitHub" target="_blank">GitHub</GlassButton>
      <GlassButton href="https://linkedin.com/in/kanishka-arde" title="LinkedIn" target="_blank">LinkedIn</GlassButton>
    </div>
  );
}
