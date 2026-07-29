import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  CanvasTexture,
  DoubleSide,
  Mesh,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

const CYLINDER_OPACITY = 0.08;

function createCircuitTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  ctx.fillStyle = "#05080d";
  ctx.fillRect(0, 0, size, size);

  const gridStep = 32;
  ctx.strokeStyle = "rgba(88, 156, 220, 0.14)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += gridStep) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(110, 175, 240, 0.22)";
  ctx.lineWidth = 1.5;
  for (let y = gridStep; y < size; y += gridStep * 2) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += gridStep * 2) {
      ctx.lineTo(x + gridStep, y);
      ctx.lineTo(x + gridStep, y + gridStep);
    }
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(130, 190, 255, 0.28)";
  for (let x = gridStep; x < size; x += gridStep * 2) {
    for (let y = gridStep; y < size; y += gridStep * 2) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function AbstractCylinder() {
  const ref = useRef<Mesh | null>(null);
  const texture = useMemo(() => createCircuitTexture(), []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += 0.0012 * delta * 60;
    }
  });

  if (!texture) {
    return null;
  }

  return (
    <mesh ref={ref} rotation={[0, 0, 0]}>
      <cylinderGeometry args={[1.6, 1.6, 2.8, 64, 1, true]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={CYLINDER_OPACITY}
        side={DoubleSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function CylinderScene() {
  return (
    <group position={[0, -0.2, 0]}>
      <AbstractCylinder />
    </group>
  );
}

export default function HeroCylinder() {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div className="hero-cylinder" aria-hidden>
      <Canvas camera={{ position: [0, 0, 5], fov: 36 }} style={{ width: "100%", height: "100%" }}>
        {!prefersReduced && <CylinderScene />}
      </Canvas>
    </div>
  );
}
