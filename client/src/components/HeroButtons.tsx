import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import facts from "@/data/facts";

type Ripple = { id: number; x: number; y: number };

function GlassButton({ children, href, title, primary = false }: {
  children: React.ReactNode;
  href: string;
  title: string;
  primary?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const rippleId = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handlePointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (!primary || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = Math.max(-6, Math.min(6, (event.clientX - rect.left - rect.width / 2) * 0.12));
    const offsetY = Math.max(-6, Math.min(6, (event.clientY - rect.top - rect.height / 2) * 0.12));
    const safeOffset = (offset: number, available: number) => Math.sign(offset) * Math.min(Math.abs(offset), Math.max(0, available - 1));
    const x = safeOffset(offsetX, offsetX > 0 ? rect.right - event.clientX : event.clientX - rect.left);
    const y = safeOffset(offsetY, offsetY > 0 ? rect.bottom - event.clientY : event.clientY - rect.top);
    event.currentTarget.style.setProperty("--mag-x", `${x}px`);
    event.currentTarget.style.setProperty("--mag-y", `${y}px`);
  };
  const resetMagnet = (event: React.PointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty("--mag-x", "0px");
    event.currentTarget.style.setProperty("--mag-y", "0px");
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
      show: { opacity: 1, transition: { duration: 0.45, ease: "easeOut" } },
    }}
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
    <GlassButton href="#portfolio" title="Explore Projects" primary>Explore Projects <span className="button-arrow" aria-hidden="true">→</span></GlassButton>
    <GlassButton href="#resume" title="View Resume">View Resume <span className="button-arrow" aria-hidden="true">↗</span></GlassButton>
    <GlassButton href={facts.links.github} title="GitHub">GitHub</GlassButton>
    <GlassButton href={facts.links.linkedin} title="LinkedIn">LinkedIn</GlassButton>
  </motion.div>;
}
