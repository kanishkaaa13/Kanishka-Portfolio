import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function HeroPreloader({ onComplete }: { onComplete: () => void }) {
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    // This hero does not load external assets through drei's useProgress tracker.
    // Driving the intro from that tracker can leave it at 0% forever.
    const duration = 1200;
    const stepTime = 12;
    const steps = duration / stepTime;
    let currentStep = 0;

    const timer = window.setInterval(() => {
      currentStep += 1;
      setDisplayPercent(Math.min(Math.floor((currentStep / steps) * 100), 100));
      if (currentStep >= steps) window.clearInterval(timer);
    }, stepTime);

    return () => window.clearInterval(timer);
  }, []);

  // Trigger completion hook once progress reaches 100%
  useEffect(() => {
    if (displayPercent >= 100) {
      const timeout = setTimeout(() => {
        onComplete();
      }, 300); // Brief hold for cinematic feel
      return () => clearTimeout(timeout);
    }
  }, [displayPercent, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "#000000",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "clamp(3rem, 8vw, 7rem)",
          fontWeight: 300,
          color: "#ffffff",
          letterSpacing: "-2px",
          userSelect: "none",
        }}
      >
        {displayPercent}%
      </div>
    </motion.div>
  );
}
