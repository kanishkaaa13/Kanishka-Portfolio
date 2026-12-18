import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import facts from "@/data/facts";

const NODES = facts.journey.map((item) => ({
  label: item.year === "Today" ? "Today" : item.year,
  description: item.text,
  detail: item.text,
  match: item.text,
}));

export default function AITimeline() {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealFallback, setRevealFallback] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.12, margin: "0px 0px -8% 0px" });
  const timelineVisible = inView || revealFallback;
  const selectedNode = selected === null ? null : NODES[selected];
  const relatedProject = selectedNode ? facts.projects.find((project) => project.title === selectedNode.detail || project.summary.includes(selectedNode.match) || project.stack.some((item) => item.includes(selectedNode.match))) : null;
  const relatedText = selectedNode?.detail === "Education" ? facts.education[0].degree : relatedProject ? `${relatedProject.title}: ${relatedProject.summary}` : selectedNode?.detail;

  useEffect(() => {
    const bounds = ref.current?.getBoundingClientRect();
    if (bounds && bounds.top < window.innerHeight && bounds.bottom > 0) {
      setRevealFallback(true);
    }

    const timeout = window.setTimeout(() => setRevealFallback(true), 1500);
    return () => window.clearTimeout(timeout);
  }, []);

  return <div ref={ref} className="journey-timeline">
    <div className="journey-track" aria-label="Engineering and AI journey">
      <svg className="journey-line" viewBox="0 0 1000 4" preserveAspectRatio="none" aria-hidden="true"><motion.line x1="0" y1="2" x2="1000" y2="2" stroke="url(#journey-gradient)" strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={timelineVisible ? { pathLength: 1 } : {}} transition={{ duration: 1.6, ease: "easeInOut" }} /><defs><linearGradient id="journey-gradient"><stop stopColor="#4f6df5"/><stop offset="1" stopColor="#3cc4e8"/></linearGradient></defs></svg>
      <svg className="journey-vertical-line" viewBox="0 0 4 1000" preserveAspectRatio="none" aria-hidden="true"><motion.line x1="2" y1="0" x2="2" y2="1000" stroke="url(#journey-gradient-v)" strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={timelineVisible ? { pathLength: 1 } : {}} transition={{ duration: 1.6, ease: "easeInOut" }} /><defs><linearGradient id="journey-gradient-v" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#4f6df5"/><stop offset="1" stopColor="#3cc4e8"/></linearGradient></defs></svg>
      {NODES.map((node, index) => <motion.button key={node.label} type="button" className={`journey-node${selected === index ? " is-selected" : ""}`} onClick={() => setSelected(selected === index ? null : index)} aria-expanded={selected === index} initial={{ opacity: 0, y: 12 }} animate={timelineVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45, delay: 0.2 + index * 0.07 }}>
        <span className="journey-dot" aria-hidden="true"/><span className="journey-card"><strong>{node.label}</strong><span>{node.description}</span></span>
      </motion.button>)}
    </div>
    {selectedNode && <motion.aside className="journey-detail" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
      <div><span className="journey-detail-label">Related fact</span><p>{relatedText}</p></div><button type="button" onClick={() => setSelected(null)} aria-label="Close milestone details">×</button>
    </motion.aside>}
  </div>;
}
