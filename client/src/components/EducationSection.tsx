import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import facts from "@/data/facts";

export default function EducationSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: .35 });
  return <section id="education" className="content-section education-section">
    <div className="section-eyebrow">Education</div><h2 className="section-heading">Academic <em>Journey</em></h2>
    <div ref={ref} className="education-timeline">
      <motion.div className="education-timeline-line" initial={{ scaleY: 0 }} animate={inView ? { scaleY: 1 } : {}} transition={{ duration: .9, ease: "easeOut" }}/>
      {(facts.education as readonly { degree: string; institute: string; cgpa?: string; status?: string; graduationYear?: string; years?: string; coursework?: readonly string[] }[]).filter((entry) => entry.degree && entry.institute).map((entry, index) => {
        const graduation = entry.graduationYear ?? entry.years;
        const coursework = (entry.coursework ?? []).filter((course) => course && course !== "TODO_CONFIRM");
        return <motion.article key={`${entry.degree}-${index}`} className="edu-card edu-timeline-card" initial={{ opacity: 0, x: 18 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ duration: .5, delay: index * .12 }}>
          <span className="education-timeline-dot" aria-hidden="true"/><div className="edu-year">{graduation}</div><h3 className="edu-degree">{entry.degree}</h3><div className="edu-school">{entry.institute}</div>
          <div className="education-meta">{entry.status && <span>{entry.status}</span>}{entry.cgpa && <span>CGPA {entry.cgpa}</span>}</div>
          {coursework.length > 0 && <div className="coursework-block"><div className="coursework-label">Relevant coursework</div><div className="coursework-chips">{coursework.map((course) => <span key={course}>{course}</span>)}</div></div>}
        </motion.article>;
      })}
    </div>
  </section>;
}
