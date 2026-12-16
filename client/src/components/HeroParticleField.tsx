import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";

function Wave({ mobile }: { mobile: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { camera, gl, setFrameloop } = useThree();
  const geometry = useMemo(() => {
    const columns = mobile ? 80 : 150;
    const rows = mobile ? 50 : 100;
    const positions = new Float32Array(columns * rows * 3);
    const colors = new Float32Array(columns * rows * 3);
    const purple = new THREE.Color("#6a4fd6");
    const blue = new THREE.Color("#4f8bff");
    const cyan = new THREE.Color("#6fe0ff");
    for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
      const i = row * columns + col;
      const x = (col / (columns - 1) - 0.5) * 15;
      const y = (row / (rows - 1) - 0.5) * 6;
      positions.set([x, y, 0], i * 3);
      const u = col / (columns - 1);
      const color = u < 0.5 ? purple.clone().lerp(blue, u * 2) : blue.clone().lerp(cyan, (u - 0.5) * 2);
      colors.set([color.r, color.g, color.b], i * 3);
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    result.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return result;
  }, [mobile]);

  useEffect(() => {
    const canvas = gl.domElement;
    const observer = new IntersectionObserver(([entry]) => setFrameloop(entry.isIntersecting ? "always" : "never"));
    observer.observe(canvas);
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 0.12;
      pointer.current.y = (0.5 - event.clientY / window.innerHeight) * 0.08;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { observer.disconnect(); window.removeEventListener("pointermove", onMove); };
  }, [gl, setFrameloop]);

  useFrame(({ clock }) => {
    const object = pointsRef.current;
    if (!object) return;
    const position = object.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime * (Math.PI * 2 / 14);
    const a = position.array as Float32Array;
    for (let i = 0; i < a.length; i += 3) {
      const x = a[i], y = a[i + 1];
      a[i + 2] = Math.sin(x * 0.72 + t) * 0.55 + Math.cos(y * 1.05 - t * 0.8) * 0.34 + Math.sin((x + y) * 0.36 - t) * 0.25;
    }
    position.needsUpdate = true;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.current.x, 0.025);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.current.y, 0.025);
    camera.lookAt(0, 0, 0);
  });

  return <points ref={pointsRef} geometry={geometry} rotation={[-0.18, 0, -0.08]}>
    <pointsMaterial size={mobile ? 0.025 : 0.022} vertexColors transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
  </points>;
}

export default function HeroParticleField() {
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 768px), (pointer: coarse)").matches);
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [webgl, setWebgl] = useState(true);
  useEffect(() => {
    const size = window.matchMedia("(max-width: 768px), (pointer: coarse)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const resize = () => setMobile(size.matches);
    const motionChange = () => setReduced(motion.matches);
    size.addEventListener("change", resize); motion.addEventListener("change", motionChange);
    try { const canvas = document.createElement("canvas"); setWebgl(!!(canvas.getContext("webgl2") || canvas.getContext("webgl"))); } catch { setWebgl(false); }
    return () => { size.removeEventListener("change", resize); motion.removeEventListener("change", motionChange); };
  }, []);
  if (reduced || mobile || !webgl) return <div className="hero-particle-static" aria-hidden="true" />;
  return <div className="hero-particle-field" aria-hidden="true"><Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 12], fov: 48 }} gl={{ alpha: true, antialias: false }} fallback={<div className="hero-particle-static" />}><Wave mobile={mobile} /></Canvas></div>;
}
