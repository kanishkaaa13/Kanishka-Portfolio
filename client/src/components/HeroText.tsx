import { motion } from "framer-motion";
import facts from "@/data/facts";

const reveal = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" as const } } };

export default function HeroText() {
  return <div className="hero-content">
    <motion.div className="hero-eyebrow" variants={reveal}>{facts.role}</motion.div>
    <motion.div className="hero-title-wrap" variants={reveal}><h1 className="hero-name"><span>KANISHKA</span> <span>ARDE</span></h1></motion.div>
    <motion.div className="hero-subtitle-rotator" variants={reveal}><div className="rotator-inner">{facts.subtitle.toUpperCase()}</div></motion.div>
    <motion.p className="hero-tagline" variants={reveal}>{facts.tagline}</motion.p>
  </div>;
}
