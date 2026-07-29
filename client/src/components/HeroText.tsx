import { motion } from "framer-motion";
import * as React from "react";

export default function HeroText() {
  return (
    <div className="hero-content" aria-hidden={false}>
      <div className="hero-eyebrow">E&TC ENGINEER</div>
      <div className="hero-title-wrap">
        <motion.h1
          className="hero-name"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          KANISHKA
        </motion.h1>
      </div>

      <motion.div
        className="hero-subtitle-rotator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        aria-hidden={false}
      >
        <div className="rotator-inner">
          <motion.div
            className="rotator-item"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: [0, 1, 0], y: [6, 0, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          >
            Artificial Intelligence
          </motion.div>
          <motion.div
            className="rotator-item"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], y: [6, 0, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 2 }}
          >
            Machine Learning
          </motion.div>
          <motion.div
            className="rotator-item"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], y: [6, 0, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 4 }}
          >
            Embedded Systems
          </motion.div>
          <motion.div
            className="rotator-item"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], y: [6, 0, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 6 }}
          >
            Computer Vision
          </motion.div>
          <motion.div
            className="rotator-item"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], y: [6, 0, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 8 }}
          >
            Full Stack Development
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
