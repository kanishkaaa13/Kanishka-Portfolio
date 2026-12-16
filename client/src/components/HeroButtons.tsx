import { motion } from "framer-motion";
import facts from "@/data/facts";

function GlassButton({ children, href, title, primary = false }: { children: React.ReactNode; href: string; title: string; primary?: boolean }) {
  return <motion.a href={href} className={`glass-btn${primary ? " glass-btn-primary" : ""}`} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } } }} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} title={title}><span className="glass-inner">{children}</span></motion.a>;
}

export default function HeroButtons() {
  return <motion.div className="hero-buttons" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}>
    <GlassButton href="#portfolio" title="Explore Projects" primary>Explore Projects <span aria-hidden="true">→</span></GlassButton>
    <GlassButton href="#resume" title="View Resume">View Resume <span aria-hidden="true">↗</span></GlassButton>
    <GlassButton href={facts.links.github} title="GitHub">GitHub</GlassButton>
    <GlassButton href={facts.links.linkedin} title="LinkedIn">LinkedIn</GlassButton>
  </motion.div>;
}
