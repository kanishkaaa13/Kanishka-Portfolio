import * as React from "react";
import { motion } from "framer-motion";
import facts from "@/data/facts";

function GlassButton({ children, href, onClick, title, primary = false }: any) {
  return (
    <motion.a
      href={href}
      onClick={onClick}
      className={`glass-btn${primary ? " glass-btn-primary" : ""}`}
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
      <GlassButton href="#portfolio" title="Explore Projects" primary>Explore Projects <span aria-hidden="true">→</span></GlassButton>
      <GlassButton href="#resume" title="View Resume">View Resume <span aria-hidden="true">↗</span></GlassButton>
      <GlassButton href={facts.person.links.github} title="GitHub">GitHub</GlassButton>
      <GlassButton href={facts.person.links.linkedin} title="LinkedIn">LinkedIn</GlassButton>
    </div>
  );
}
