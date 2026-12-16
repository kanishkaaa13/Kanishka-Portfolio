import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import facts from "@/data/facts";

const NODES = [
  { label: "Started engineering", description: "B.E. Electronics & Telecommunication Engineering at I2IT, Pune.", detail: "Education", match: "I2IT" },
  { label: "Python", description: "A core language across the project work listed here.", detail: "Python", match: "Python" },
  { label: "Machine learning", description: "ML work includes the ExoSeekers detection pipeline.", detail: "ExoSeekers", match: "Exoplanet" },
  { label: "Deep learning", description: "ExoSeekers uses a 1D CNN with an XGBoost ensemble.", detail: "ExoSeekers", match: "1D CNN" },
  { label: "ISRO BAH", description: "ExoSeekers was built for ISRO Bharatiya Antariksh Hackathon 2026.", detail: "ISRO Bharatiya Antariksh Hackathon 2026", match: "ISRO" },
  { label: "ExoSeekers", description: "The pipeline surfaces 63 prime targets from one TESS sector.", detail: "ExoSeekers", match: "Exoplanet" },
  { label: "RAG / LangChain", description: "The AI Knowledge Assistant supports document Q&A and semantic search.", detail: "AI Knowledge Assistant", match: "LangChain" },
  { label: "FastAPI", description: "Used in the KrushiRakshak AI project.", detail: "KrushiRakshak AI", match: "FastAPI" },
  { label: "Today · MediBot", description: "Building the Webots simulation; hardware is planned for next semester.", detail: "MediBot", match: "Webots" },
];

export default function AITimeline() {
  const [selected, setSelected] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const selectedNode = selected === null ? null : NODES[selected];
  const relatedProject = selectedNode ? facts.projects.find((project) => project.title === selectedNode.detail || project.summary.includes(selectedNode.match) || project.stack.some((item) => item.includes(selectedNode.match))) : null;
  const relatedText = selectedNode?.detail === "Education" ? facts.education[0].degree : relatedProject ? `${relatedProject.title}: ${relatedProject.summary}` : selectedNode?.detail;

  return <div ref={ref} className="journey-timeline">
    <div className="journey-track" aria-label="Engineering and AI journey">
      <svg className="journey-line" viewBox="0 0 1000 4" preserveAspectRatio="none" aria-hidden="true"><motion.line x1="0" y1="2" x2="1000" y2="2" stroke="url(#journey-gradient)" strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 1.6, ease: "easeInOut" }} /><defs><linearGradient id="journey-gradient"><stop stopColor="#4f6df5"/><stop offset="1" stopColor="#3cc4e8"/></linearGradient></defs></svg>
      <svg className="journey-vertical-line" viewBox="0 0 4 1000" preserveAspectRatio="none" aria-hidden="true"><motion.line x1="2" y1="0" x2="2" y2="1000" stroke="url(#journey-gradient-v)" strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 1.6, ease: "easeInOut" }} /><defs><linearGradient id="journey-gradient-v" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#4f6df5"/><stop offset="1" stopColor="#3cc4e8"/></linearGradient></defs></svg>
      {NODES.map((node, index) => <motion.button key={node.label} type="button" className={`journey-node${selected === index ? " is-selected" : ""}`} onClick={() => setSelected(selected === index ? null : index)} aria-expanded={selected === index} initial={{ opacity: 0, y: 12 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45, delay: 0.2 + index * 0.07 }}>
        <span className="journey-dot" aria-hidden="true"/><span className="journey-card"><strong>{node.label}</strong><span>{node.description}</span></span>
      </motion.button>)}
    </div>
    {selectedNode && <motion.aside className="journey-detail" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
      <div><span className="journey-detail-label">Related fact</span><p>{relatedText}</p></div><button type="button" onClick={() => setSelected(null)} aria-label="Close milestone details">×</button>
    </motion.aside>}
  </div>;
}
