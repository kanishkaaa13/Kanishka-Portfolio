import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import facts from "@/data/facts";

const primeTargets = Number(facts.projects.find((project) => project.id === "exoseekers")?.result?.match(/\d+/)?.[0] ?? 0);
const STATS = [
  { target: facts.projects.length, label: "Projects" },
  { target: facts.hackathons.length, label: "Hackathons" },
  { target: primeTargets, label: "Prime targets (ExoSeekers)" },
];

function useCountUp(target: number, start: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | undefined;
    let raf = 0;
    const animate = (time: number) => {
      startTime ??= time;
      const progress = Math.min((time - startTime) / 1100, 1);
      setCount(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [start, target]);
  return count;
}

function StatCard({ target, label, index }: { target: number; label: string; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.3 });
  const count = useCountUp(target, visible);
  return <motion.div ref={ref} className="stat-card" initial={{ opacity: 0, y: 12 }} animate={visible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45, delay: index * 0.08 }}>
    <div className="stat-number">{count}</div><div className="stat-label">{label}</div>
  </motion.div>;
}

export default function AnimatedStats() {
  return <div className="about-stats">{STATS.map((stat, index) => <StatCard key={stat.label} {...stat} index={index} />)}</div>;
}
