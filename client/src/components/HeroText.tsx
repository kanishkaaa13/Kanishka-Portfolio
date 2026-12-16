import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import facts from "@/data/facts";

const reveal = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" as const } } };
const roleLabels = ["AI Engineer in the making", "Embedded Systems Builder", "Hackathon Participant"];

export default function HeroText() {
  const [labelIndex, setLabelIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 768px), (pointer: coarse)").matches) return;
    const timer = window.setInterval(() => setLabelIndex((index) => (index + 1) % roleLabels.length), 2800);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="hero-content">
    <motion.div className="hero-eyebrow" variants={reveal}>{facts.role}</motion.div>
    <motion.div className="hero-title-wrap" variants={reveal}><h1 className="hero-name"><span>KANISHKA</span> <span>ARDE</span></h1></motion.div>
    <motion.div className="hero-subtitle-rotator" variants={reveal} aria-live="polite"><AnimatePresence mode="wait"><motion.div key={labelIndex} className="rotator-inner" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .3 }}>{roleLabels[labelIndex]}</motion.div></AnimatePresence></motion.div>
    <motion.p className="hero-tagline" variants={reveal}>{facts.tagline}</motion.p>
  </div>;
}
