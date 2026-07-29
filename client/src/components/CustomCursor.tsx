import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, useSpring } from "framer-motion";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const ringX = useSpring(mouseX, { stiffness: 180, damping: 22, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 180, damping: 22, mass: 0.45 });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(FINE_POINTER_QUERY);
    const updateEnabled = () => {
      const isEnabled = mediaQuery.matches;
      setEnabled(isEnabled);
      document.body.classList.toggle("custom-cursor-active", isEnabled);
    };

    updateEnabled();
    mediaQuery.addEventListener("change", updateEnabled);
    return () => {
      mediaQuery.removeEventListener("change", updateEnabled);
      document.body.classList.remove("custom-cursor-active");
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const hoverSelector =
      "a, button, .project-card, .cert-chip, .contact-detail-item, .glass-btn, .footer-link, .form-submit, .nav-icon-link";

    const onMove = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);

      const target = event.target;
      if (!(target instanceof Element)) {
        setHovered(false);
        return;
      }

      setHovered(!!target.closest(hoverSelector));
    };

    const onLeave = () => {
      mouseX.set(-100);
      mouseY.set(-100);
      setHovered(false);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !mounted) {
    return null;
  }

  return createPortal(
    <>
      <motion.div
        className="cursor-dot"
        aria-hidden
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />
      <motion.div
        className={`cursor-ring${hovered ? " hovered" : ""}`}
        aria-hidden
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          pointerEvents: "none",
          zIndex: 9998,
        }}
      />
    </>,
    document.body,
  );
}
