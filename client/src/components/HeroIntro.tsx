import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const KINETIC_WORDS = "Building Intelligent Systems.".split(" ");
const TYPING_PHRASE = "Embedded Systems Developer";

function KineticLine({ isVisible }: { isVisible: boolean }) {
  return (
    <motion.p
      className="hero-title-line"
      initial={{ opacity: 0, y: 18 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      style={{ minHeight: "2rem", display: "flex", gap: "0.35em", justifyContent: "center", flexWrap: "wrap" }}
    >
      {KINETIC_WORDS.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: 16 }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.04 }}
          style={{ display: "inline-block" }}
        >
          {word}
        </motion.span>
      ))}
    </motion.p>
  );
}

function TypingText({ startTyping }: { startTyping: boolean }) {
  const [displayed, setDisplayed] = useState("");
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (!startTyping) {
      setDisplayed("");
      setCharIndex(0);
      return;
    }

    if (charIndex >= TYPING_PHRASE.length) {
      return;
    }

    const timeout = window.setTimeout(() => {
      const next = TYPING_PHRASE.slice(0, charIndex + 1);
      setDisplayed(next);
      setCharIndex((value) => value + 1);
    }, 55);

    return () => window.clearTimeout(timeout);
  }, [charIndex, startTyping]);

  return (
    <p className="hero-title-line hero-typing" style={{ minHeight: "2rem", marginBottom: "0.8rem" }}>
      {displayed}
      <span className="hero-cursor" />
    </p>
  );
}

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  maxWidth: "860px",
  width: "min(860px, 100%)",
  position: "relative",
  zIndex: 3,
  pointerEvents: "none",
  padding: "0 24px",
};

type HeroContentProps = {
  showEyebrow: boolean;
  showName: boolean;
  showTyping: boolean;
  showMeta: boolean;
  startTyping: boolean;
};

function HeroContent({ showEyebrow, showName, showTyping, showMeta, startTyping }: HeroContentProps) {
  const nameChars = "Kanishka".split("");
  const ardeChars = "Arde".split("");

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="hero-text"
      style={containerStyle}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={showEyebrow ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="hero-eyebrow"
      >
        <span />
        E&TC ENGINEER
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={showName ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="hero-name-stack"
      >
        <div className="hero-name hero-name-serif">
          {nameChars.map((char, index) => (
            <motion.span
              key={`${char}-${index}`}
              initial={{ opacity: 0, y: 24 }}
              animate={showName ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.035 }}
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </div>
        <div className="hero-name hero-name-script">
          {ardeChars.map((char, index) => (
            <motion.span
              key={`arde-${char}-${index}`}
              initial={{ opacity: 0, y: 18 }}
              animate={showName ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.35, ease: "easeOut", delay: 0.08 + index * 0.03 }}
            >
              {char}
            </motion.span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={showTyping ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <TypingText startTyping={startTyping} />
      </motion.div>

      <KineticLine isVisible={showMeta} />

      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={showMeta ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="hero-desc"
      >
        Passionate about bridging hardware and software — from embedded systems to full-stack development. Building the future one circuit at a time.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={showMeta ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="hero-badges"
      >
        <span className="hero-badge">Embedded Systems</span>
        <span className="hero-badge">Full Stack Dev</span>
        <span className="hero-badge">IoT</span>
        <span className="hero-badge">AI/ML</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={showMeta ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="hero-cta"
      >
        <a href="#portfolio" className="hero-button hero-button-primary">
          View Projects
        </a>
        <a href="#contact" className="hero-button hero-button-secondary">
          Get In Touch
        </a>
      </motion.div>
    </motion.div>
  );
}

export default function HeroIntro({ isLoaded }: { isLoaded: boolean }) {
  const [skipAnimation, setSkipAnimation] = useState(false);
  const [showEyebrow, setShowEyebrow] = useState(false);
  const [showName, setShowName] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [showMeta, setShowMeta] = useState(false);
  const [startTyping, setStartTyping] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyShown = sessionStorage.getItem("hero-intro-shown") === "true";

    if (reducedMotion || alreadyShown) {
      setSkipAnimation(true);
      return;
    }

    if (!isLoaded) {
      return;
    }

    const eyebrowTimer = window.setTimeout(() => setShowEyebrow(true), 90);
    const nameTimer = window.setTimeout(() => setShowName(true), 280);
    const typingTimer = window.setTimeout(() => {
      setShowTyping(true);
      setStartTyping(true);
    }, 840);
    const metaTimer = window.setTimeout(() => setShowMeta(true), 1180);

    return () => {
      window.clearTimeout(eyebrowTimer);
      window.clearTimeout(nameTimer);
      window.clearTimeout(typingTimer);
      window.clearTimeout(metaTimer);
    };
  }, [isLoaded]);

  if (skipAnimation) {
    return <HeroContent showEyebrow showName showTyping showMeta startTyping />;
  }

  if (!isLoaded) {
    return null;
  }

  return (
    <HeroContent
      showEyebrow={showEyebrow}
      showName={showName}
      showTyping={showTyping}
      showMeta={showMeta}
      startTyping={startTyping}
    />
  );
}
