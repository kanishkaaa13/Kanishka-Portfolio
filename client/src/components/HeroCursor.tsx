import React, { useEffect } from "react";

export default function HeroCursor() {
  useEffect(() => {
    const dot = document.getElementById("hero-cursor-dot");
    const ring = document.getElementById("hero-cursor-ring");
    if (!dot || !ring) return;
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
    function onMove(e: MouseEvent) {
      mouseX = e.clientX; mouseY = e.clientY;
    }
    function loop() {
      if(dot) dot.style.transform = `translate(${mouseX - 6}px, ${mouseY - 6}px)`;
      ringX += (mouseX - ringX - 18) * 0.14;
      ringY += (mouseY - ringY - 18) * 0.14;
      if(ring) ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      requestAnimationFrame(loop);
    }
    window.addEventListener("mousemove", onMove);
    loop();
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <>
      <div id="hero-cursor-dot" className="hero-cursor-dot" aria-hidden />
      <div id="hero-cursor-ring" className="hero-cursor-ring" aria-hidden />
    </>
  );
}
