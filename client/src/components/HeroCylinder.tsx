import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { TextureLoader, MeshStandardMaterial, Vector3, Mesh } from "three";

const IMAGES = [
  "/gallery/ai_assistant.png",
  "/gallery/dropout_system.png",
  "/gallery/exoseekers.png",
  "/gallery/forest_fire.png",
];

function CylinderLayer({ textures, index, activeIndex }: any) {
  const ref = useRef<Mesh | null>(null);
  // material
  const materialRef = useRef<MeshStandardMaterial | null>(null);

  useFrame((state, delta) => {
    if (ref.current) {
      // safe rotate
      (ref.current.rotation as any).y += (index === activeIndex ? 0.003 : 0.0015) * delta * 60;
    }
    // avoid assigning unknown props on material; keep for future shader uniforms
  });

  return (
    <mesh ref={ref} rotation={[0, 0, 0]}>
      <cylinderGeometry args={[1.6, 1.6, 2.8, 64, 1, true]} />
      <meshStandardMaterial
        ref={materialRef as any}
        map={textures[index]}
        side={2}
        transparent={true}
        opacity={index === activeIndex ? 1 : 0}
        roughness={0.45}
        metalness={0.08}
        toneMapped={true}
      />
    </mesh>
  );
}

function CylinderScene({ images = IMAGES }: any) {
  const texturesRaw = useLoader(TextureLoader, images);
  const textures = Array.isArray(texturesRaw) ? texturesRaw : [texturesRaw];
  const [active, setActive] = useState(0);
  const lastSwitch = useRef(performance.now());

  useFrame((state, delta) => {
    const now = performance.now();
    if (now - lastSwitch.current > 7000) {
      setActive((v) => (v + 1) % textures.length);
      lastSwitch.current = now;
    }
  });

  return (
    <group position={[0, -0.2, 0]}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 2]} intensity={0.6} />
      <directionalLight position={[-2, -1, -2]} intensity={0.2} />
      {textures.map((t: any, i: number) => (
        <CylinderLayer key={i} textures={textures} index={i} activeIndex={active} />
      ))}
    </group>
  );
}

export default function HeroCylinder() {
  const prefersReduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div className="hero-cylinder" aria-hidden>
      <Canvas camera={{ position: [0, 0, 5], fov: 36 }} style={{ width: "100%", height: "100%" }}>
        <CylinderScene />
      </Canvas>
    </div>
  );
}
