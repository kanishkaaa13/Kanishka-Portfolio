import { motion } from "framer-motion";
import * as React from "react";
import facts from "@/data/facts";

export default function HeroText() {
  return (
    <div className="hero-content" aria-hidden={false}>
      <div className="hero-eyebrow">{facts.hero.eyebrow}</div>
      <div className="hero-title-wrap">
        <motion.h1
          className="hero-name"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          {facts.person.name.toUpperCase()}
        </motion.h1>
      </div>

      <motion.div
        className="hero-subtitle-rotator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        aria-hidden={false}
      >
        <div className="rotator-inner">{facts.hero.subtitle}</div>
      </motion.div>
      <p className="hero-tagline">{facts.hero.tagline}</p>
    </div>
  );
}
