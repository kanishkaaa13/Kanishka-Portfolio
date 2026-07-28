import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, useTexture } from "@react-three/drei";
import * as THREE from "three";

const scenes = [
  {
    label: "Neural Intelligence",
    accent: "#66b2ff",
    description: "AI / ML",
    palette: ["#06080d", "#0f1e36", "#3b2d91", "#74b8ff"],
    theme: "neural",
  },
  {
    label: "Embedded Intelligence",
    accent: "#7d72ff",
    description: "Embedded Systems",
    palette: ["#05070b", "#101421", "#2b3654", "#8e78ff"],
    theme: "hardware",
  },
  {
    label: "Spatial Perception",
    accent: "#88d7ff",
    description: "Computer Vision",
    palette: ["#040608", "#0c1620", "#355d7d", "#e6f6ff"],
    theme: "vision",
  },
  {
    label: "Data Intelligence",
    accent: "#6cb8ff",
    description: "Data Science",
    palette: ["#030508", "#0b1220", "#1e2b3e", "#7cc4ff"],
    theme: "data",
  },
  {
    label: "Autonomous Systems",
    accent: "#88c6ff",
    description: "Robotics / IoT",
    palette: ["#04070b", "#111b2b", "#2d3652", "#91c7ff"],
    theme: "robotics",
  },
] as const;

function createTexture(theme: (typeof scenes)[number]["theme"]) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return canvas;
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#010205");
  gradient.addColorStop(0.65, "#0a101b");
  gradient.addColorStop(1, "#03050a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.globalAlpha = 0.6;
  for (let i = 0; i < 140; i += 1) {
    const x = (i * 97) % canvas.width;
    const y = (i * 73) % canvas.height;
    const radius = 6 + (i % 7) * 2;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 3);
    glow.addColorStop(0, "rgba(120, 180, 255, 0.16)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.beginPath();
    ctx.arc(x, y, radius * 3, 0, Math.PI * 2);
    ctx.fillStyle = glow;
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    const x = 120 + i * 180;
    ctx.beginPath();
    ctx.moveTo(x, 80);
    ctx.quadraticCurveTo(x + 90, canvas.height / 2, x + 20, canvas.height - 50);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(116, 184, 255, 0.28)";
  ctx.lineWidth = 3;

  if (theme === "neural") {
    for (let i = 0; i < 16; i += 1) {
      const x = 220 + (i % 4) * 240;
      const y = 180 + Math.floor(i / 4) * 180;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fill();
      if (i < 15) {
        const nextX = 220 + (((i + 1) % 4) * 240);
        const nextY = 180 + (Math.floor((i + 1) / 4) * 180);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(nextX, nextY);
        ctx.stroke();
      }
    }
  }

  if (theme === "hardware") {
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 3;
    ctx.strokeRect(240, 180, 620, 280);
    ctx.strokeRect(320, 250, 430, 140);
    ctx.beginPath();
    for (let i = 0; i < 7; i += 1) {
      ctx.moveTo(280 + i * 80, 200);
      ctx.lineTo(280 + i * 80, 430);
      ctx.moveTo(280, 220 + i * 36);
      ctx.lineTo(820, 220 + i * 36);
    }
    ctx.stroke();
  }

  if (theme === "vision") {
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(canvas.width * 0.5, canvas.height * 0.5, 220, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.5 - 150, canvas.height * 0.5 - 80);
    ctx.lineTo(canvas.width * 0.5 + 140, canvas.height * 0.5 + 70);
    ctx.moveTo(canvas.width * 0.5 - 120, canvas.height * 0.5 + 120);
    ctx.lineTo(canvas.width * 0.5 + 170, canvas.height * 0.5 - 120);
    ctx.stroke();
  }

  if (theme === "data") {
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(190, 720);
    ctx.quadraticCurveTo(420, 560, 600, 610);
    ctx.quadraticCurveTo(780, 650, 980, 460);
    ctx.quadraticCurveTo(1160, 320, 1420, 340);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const x = 220 + i * 160;
      const y = 700 - (i % 3) * 70;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fill();
    }
  }

  if (theme === "robotics") {
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(330, 290);
    ctx.lineTo(520, 290);
    ctx.lineTo(520, 430);
    ctx.lineTo(440, 430);
    ctx.lineTo(440, 500);
    ctx.lineTo(620, 500);
    ctx.lineTo(620, 430);
    ctx.lineTo(540, 430);
    ctx.lineTo(540, 290);
    ctx.lineTo(700, 290);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(500, 250, 20, 0, Math.PI * 2);
    ctx.stroke();
  }

  const overlay = ctx.createLinearGradient(0, 0, 0, canvas.height);
  overlay.addColorStop(0, "rgba(255,255,255,0.04)");
  overlay.addColorStop(0.5, "rgba(0,0,0,0)");
  overlay.addColorStop(1, "rgba(0,0,0,0.4)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  return canvas;
}

export default function CurvedGallery() {
  const [isMobile, setIsMobile] = useState(false);
  const [isWebGLSupported, setIsWebGLSupported] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    try {
      const canvas = document.createElement("canvas");
      const support = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
      );
      setIsWebGLSupported(support);
    } catch {
      setIsWebGLSupported(false);
    }

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (isMobile || !isWebGLSupported) {
    return (
      <div className="hero-fallback" style={{ width: "100%", height: "100%", borderRadius: "2rem", background: "linear-gradient(135deg, rgba(10,12,22,0.95), rgba(16,23,37,0.85))", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 24px 80px rgba(0,0,0,0.34)" }} />
    );
  }

  const handleNext = () => setActiveIndex((value) => (value + 1) % scenes.length);
  const handlePrev = () => setActiveIndex((value) => (value - 1 + scenes.length) % scenes.length);

  return (
    <div
      style={{ width: "100%", height: "100%", position: "relative" }}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: y * -6, y: x * 8 });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <Canvas
        camera={{ position: [0, 0, 3.1], fov: 45 }}
        dpr={Math.min(window.devicePixelRatio, 2)}
        gl={{ alpha: true, antialias: true }}
        style={{ width: "100%", height: "100%" }}
      >
        <color attach="background" args={["#020306"]} />
        <ambientLight intensity={0.55} />
        <pointLight position={[4, 3, 4]} intensity={1.4} color="#7ec8ff" />
        <pointLight position={[-3, -2, 4]} intensity={1.2} color="#8d77ff" />
        <directionalLight position={[0, 5, 5]} intensity={1.2} color="#f6f2ff" />
        <CurvedScreen activeIndex={activeIndex} tilt={tilt} />
        <Stars radius={24} depth={80} count={1400} factor={3.4} saturation={0} fade speed={0.6} />
      </Canvas>

      <div className="hero-visual-overlay">
        <button type="button" aria-label="Previous visual" onClick={handlePrev}>←</button>
        <div>
          <div>{scenes[activeIndex].description}</div>
          <div>{scenes[activeIndex].label}</div>
        </div>
        <button type="button" aria-label="Next visual" onClick={handleNext}>→</button>
      </div>
    </div>
  );
}

function CurvedScreen({ activeIndex, tilt }: { activeIndex: number; tilt: { x: number; y: number } }) {
  // createTexture returns an HTMLCanvasElement; convert to data URLs for useTexture
  const canvases = scenes.map((scene) => createTexture(scene.theme));
  const dataUrls = canvases.map((c) => c.toDataURL && c.toDataURL());
  const textures = useTexture(dataUrls as string[]);

  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const texArray = Array.isArray(textures) ? textures : [textures];
  texArray.forEach((texture: any) => {
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
  });

  useFrame((state, delta) => {
    if (!groupRef.current) {
      return;
    }

    groupRef.current.rotation.y += delta * 0.12;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, tilt.x * 0.03, delta * 3);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, tilt.y * 0.01, delta * 3);

    if (ringRef.current) {
      ringRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.7) * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[4.1, 4.1, 2.4, 180, 1, true, Math.PI * 0.8, Math.PI * 0.39]} />
        <meshPhysicalMaterial
          map={texArray[activeIndex]}
          roughness={0.14}
          metalness={0.38}
          clearcoat={0.95}
          clearcoatRoughness={0.15}
          transparent={false}
          emissive={new THREE.Color("#0b1422")}
          emissiveIntensity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={ringRef} position={[0, 0, 0]}>
        <torusGeometry args={[4.45, 0.05, 16, 120]} />
        <meshBasicMaterial color="#86bbff" opacity={0.55} transparent />
      </mesh>
      <mesh position={[0, 0, 0.06]}>
        <cylinderGeometry args={[3.9, 3.9, 2.3, 120, 1, true, Math.PI * 0.8, Math.PI * 0.39]} />
        <meshBasicMaterial color="#04070b" transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
