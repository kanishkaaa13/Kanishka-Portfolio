import { motion } from "framer-motion";
import facts from "@/data/facts";

const reveal = (delay: number) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" as const, delay } },
});
const titleLetters = Array.from("KANISHKA ARDE");

export default function HeroText() {
  return <motion.div className="hero-content" variants={{ hidden: {}, show: {} }}>
    <motion.div className="hero-eyebrow" variants={reveal(0)}>{facts.profile.heroEyebrow}</motion.div>
    <motion.div className="hero-title-wrap" variants={{ hidden: {}, show: {} }}>
      <h1 className="hero-name" aria-label="KANISHKA ARDE">
        {titleLetters.map((letter, index) => letter === " "
          ? <span key={`space-${index}`} aria-hidden="true"> </span>
          : <motion.span
            key={`${letter}-${index}`}
            className="hero-name-letter"
            aria-hidden="true"
            variants={{
              hidden: { opacity: 0, y: 18 },
              show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut", delay: 0.09 + index * 0.035 } },
            }}
          >{letter}</motion.span>)}
      </h1>
    </motion.div>
    <motion.div className="hero-subtitle-rotator" variants={reveal(0.18)}>{facts.profile.heroSubtitle}</motion.div>
    <motion.p className="hero-tagline" variants={reveal(0.27)}>{facts.profile.heroLine}</motion.p>
  </motion.div>;
}
