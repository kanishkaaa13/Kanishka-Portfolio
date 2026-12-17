import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import facts from "@/data/facts";

type Ripple = { id: number; x: number; y: number };

function GlassButton({ children, href, title, primary = false, index }: {
  children: React.ReactNode;
  href: string;
  title: string;
  primary?: boolean;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, { stiffness: 340, damping: 24 });
  const y = useSpring(targetY, { stiffness: 340, damping: 24 });
  const rippleId = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handlePointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (!primary || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    targetX.set(Math.max(-6, Math.min(6, (event.clientX - rect.left - rect.width / 2) * 0.12)));
    targetY.set(Math.max(-6, Math.min(6, (event.clientY - rect.top - rect.height / 2) * 0.12)));
  };
  const resetMagnet = () => {
    targetX.set(0);
    targetY.set(0);
  };
  const addRipple = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (!primary || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ripple = { id: ++rippleId.current, x: event.clientX - rect.left, y: event.clientY - rect.top };
    setRipples((current) => [...current.slice(-1), ripple]);
  };

  return <motion.a
    href={href}
    className={`glass-btn${primary ? " glass-btn-primary" : ""}`}
    variants={{
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { duration: 0.45, ease: "easeOut", delay: index * 0.09 } },
    }}
    style={primary ? { x, y } : undefined}
    whileHover={primary ? undefined : { y: -2 }}
    whileTap={reduceMotion ? undefined : { scale: 0.98 }}
    onPointerMove={handlePointerMove}
    onPointerLeave={resetMagnet}
    onPointerDown={addRipple}
    title={title}
  >
    <span className="glass-inner">{children}</span>
    {ripples.map((ripple) => <span
      key={ripple.id}
      className="button-ripple"
      style={{ left: ripple.x, top: ripple.y }}
      onAnimationEnd={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))}
      aria-hidden="true"
    />)}
  </motion.a>;
}

export default function HeroButtons() {
  return <motion.div
    className="hero-buttons"
    variants={{
      hidden: { opacity: 0, y: 18 },
      show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut", delay: 0.36, staggerChildren: 0.09 } },
    }}
  >
    <GlassButton href="#portfolio" title="Explore Projects" primary index={0}>Explore Projects <span className="button-arrow" aria-hidden="true">→</span></GlassButton>
    <GlassButton href="#resume" title="View Resume" index={1}>View Resume <span className="button-arrow" aria-hidden="true">↗</span></GlassButton>
    <GlassButton href={facts.links.github} title="GitHub" index={2}>GitHub</GlassButton>
    <GlassButton href={facts.links.linkedin} title="LinkedIn" index={3}>LinkedIn</GlassButton>
  </motion.div>;
}
