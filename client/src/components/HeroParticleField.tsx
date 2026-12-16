import { useEffect, useRef } from "react";

/** Lightweight, self-drawn point-cloud wave with a static reduced-motion/mobile fallback. */
export default function HeroParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isMobile = window.matchMedia("(max-width: 700px)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    const columns = isMobile.matches ? 30 : 58;
    const rows = isMobile.matches ? 17 : 28;
    const points = Array.from({ length: columns * rows }, (_, index) => ({
      column: index % columns,
      row: Math.floor(index / columns),
    }));

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const draw = (time: number) => {
      if (!width || !height) return;
      const animate = !reducedMotion.matches && !isMobile.matches;
      const phase = animate ? time * 0.00042 : 0;
      const shiftX = animate ? pointerX * 12 : 0;
      const shiftY = animate ? pointerY * 8 : 0;
      context.clearRect(0, 0, width, height);

      const projected = points.map(({ column, row }) => {
        const u = column / (columns - 1);
        const v = row / (rows - 1);
        const x = (u - 0.5) * width * 1.22 + shiftX;
        const wave = Math.sin(u * 9 + phase) * 0.13 + Math.cos(u * 5.2 - phase * 0.7) * 0.09;
        const ridge = Math.exp(-Math.pow((u - 0.54) * 3.2, 2)) * 0.11;
        const y = height * (0.45 + wave + ridge) + (v - 0.5) * height * 0.44 + shiftY;
        const depth = 1 - Math.abs(v - 0.5) * 1.25;
        return { x, y, alpha: Math.max(0.08, depth * (0.34 + (Math.sin(column * 2.3 + row * 4.1) + 1) * 0.18)) };
      });

      context.lineWidth = 0.65;
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const point = projected[index];
          context.fillStyle = `rgba(151, 198, 255, ${point.alpha})`;
          context.beginPath();
          context.arc(point.x, point.y, row % 4 === 0 ? 1.35 : 0.9, 0, Math.PI * 2);
          context.fill();

          if (column + 1 < columns) {
            const next = projected[index + 1];
            context.strokeStyle = `rgba(89, 155, 231, ${point.alpha * 0.24})`;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(next.x, next.y);
            context.stroke();
          }
          if (row + 1 < rows && column % 2 === 0) {
            const below = projected[index + columns];
            context.strokeStyle = `rgba(100, 128, 222, ${point.alpha * 0.12})`;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(below.x, below.y);
            context.stroke();
          }
        }
      }
      if (animate && visible) frame = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      window.cancelAnimationFrame(frame);
      if (visible) frame = window.requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    reducedMotion.addEventListener("change", resize);
    isMobile.addEventListener("change", resize);
    resize();
    if (!reducedMotion.matches && !isMobile.matches) frame = window.requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      reducedMotion.removeEventListener("change", resize);
      isMobile.removeEventListener("change", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-particle-field" aria-hidden="true" />;
}
