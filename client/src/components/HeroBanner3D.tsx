import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, useTexture } from "@react-three/drei";
import * as THREE from "three";

const IMAGES = [
  "/gallery/ai_assistant.png",
  "/gallery/dropout_system.png",
  "/gallery/exoseekers.png",
  "/gallery/forest_fire.png",
];

// Vertex shader: pass through UV and world normal/pos for effects
const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fragment shader: sample texture cleanly (no stripes), apply subtle chromatic aberration near edges
const fragmentShader = `
  precision highp float;
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uImageAspect; // image width / height
  uniform float uMeshAspect;  // mesh width / height
  uniform vec3 uTint;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  // Cover-fit UV transform to preserve object-fit: cover
  vec2 coverUV(vec2 uv, float meshAspect, float imgAspect) {
    // uv in [0,1], center and scale
    float meshRatio = meshAspect;
    float imgRatio = imgAspect;
    float scaleX = 1.0;
    float scaleY = 1.0;
    if (meshRatio > imgRatio) {
      // mesh wider than image -> scale Y
      scaleY = meshRatio / imgRatio;
    } else {
      // mesh taller than image -> scale X
      scaleX = imgRatio / meshRatio;
    }
    vec2 centered = uv - 0.5;
    centered.x *= scaleX;
    centered.y *= scaleY;
    return centered + 0.5;
  }

  void main() {
    // Clean UV mapping with cover behaviour
    vec2 uv = coverUV(vUv, uMeshAspect, uImageAspect);

    // Avoid sampling outside: clamp
    uv = clamp(uv, 0.0, 1.0);

    // Edge factor for top/bottom (for chromatic aberration/refraction)
    float edgeTop = smoothstep(0.85, 0.95, uv.y);
    float edgeBottom = smoothstep(0.15, 0.05, uv.y);
    float edgeFactor = max(edgeTop, edgeBottom);

    // Chromatic aberration offset magnitude (small)
    float ca = 0.004 * edgeFactor;
    ca *= 0.5 + 0.5 * sin(uTime * 0.8);

    // Sample RGB channels separately with tiny offsets for chromatic aberration
    vec4 cr = texture2D(uTexture, clamp(uv + vec2(ca, 0.0), 0.0, 1.0));
    vec4 cg = texture2D(uTexture, clamp(uv, 0.0, 1.0));
    vec4 cb = texture2D(uTexture, clamp(uv - vec2(ca, 0.0), 0.0, 1.0));

    vec3 color = vec3(cr.r, cg.g, cb.b);

    // subtle glassy edge: fresnel + vertical vignette
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 3.0);
    float vignette = smoothstep(0.0, 0.5, 1.0 - distance(vUv, vec2(0.5, 0.5)));

    // combine base color with small rim highlight and tint
    vec3 rim = vec3(0.9, 0.95, 1.0) * fresnel * 0.12 * edgeFactor;
    color = color + rim;

    // add a tiny global tint (allows styling)
    color = mix(color, color * uTint, 0.06);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function usePreparedTextures(urls: string[]) {
  // load textures and prepare filtering/wraps
  const textures = useTexture(urls);

  useEffect(() => {
    if (!textures) return;
    const arr = Array.isArray(textures) ? textures : [textures];
    arr.forEach((t: any) => {
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = false;
      // correct encoding for colors
      if (t.colorSpace === undefined) t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [textures]);

  return textures;
}

type Props = {
  width?: number; // visible cylinder arc width in units
  height?: number; // mesh height
  radius?: number; // cylinder radius
};

export default function HeroBanner3D({ width = 9.0, height = 2.4, radius = 5.0 }: Props) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);
  const textures = usePreparedTextures(IMAGES);

  useEffect(() => {
    let id: any;
    if (playing) {
      id = setInterval(() => setActive((v) => (v + 1) % IMAGES.length), 4200);
    }
    return () => clearInterval(id);
  }, [playing]);

  useFrame(({ clock }) => {
    setTime(clock.getElapsedTime());
  });

  // compute mesh aspect for cover-fit (approx width / height in UV space)
  const meshAspect = useMemo(() => {
    // Cylinder thetaLength determines horizontal span in model space; approximate arc length
    const thetaLength = Math.PI * 0.9; // same as below geometry
    const arcLen = radius * thetaLength;
    return arcLen / height;
  }, [radius, height]);

  return (
    <div style={{ position: "relative", width: "100%", height: 520 }}>
      <Canvas camera={{ position: [0, 0, 8], fov: 36 }} style={{ width: "100%", height: "100%" }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 5, 10]} intensity={0.6} />

        <group position={[0, 0, 0]}> 
          <mesh rotation={[0, 0, 0]}>
            {/* CylinderGeometry(radiusTop, radiusBottom, height, radialSegments, heightSegments, openEnded, thetaStart, thetaLength) */}
            <cylinderGeometry args={[radius, radius, height, 256, 1, true, -Math.PI * 0.45, Math.PI * 0.9]} />
            {/* Shader material: feed the currently active texture */}
            <shaderMaterial
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              uniforms={{
                uTexture: { value: textures ? (Array.isArray(textures) ? textures[active] : textures) : null },
                uTime: { value: time },
                uImageAspect: { value: textures && (textures as any)[active]?.image ? (textures as any)[active].image.width / Math.max(1, (textures as any)[active].image.height) : 1.78 },
                uMeshAspect: { value: meshAspect },
                uTint: { value: new THREE.Color(1.0, 1.0, 1.0) },
              }}
              transparent={false}
              depthTest={true}
              depthWrite={true}
            />
          </mesh>

          {/* subtle mirrored reflection beneath the banner */}
          <mesh position={[0, -height * 0.55, 0]} rotation={[-Math.PI, 0, 0]} scale={[1, 0.45, 1]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial color="#000" transparent opacity={0.08} />
          </mesh>
        </group>
      </Canvas>

      {/* Centered category title overlay */}
      <div style={{ position: "absolute", left: 0, right: 0, top: "38%", display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <div style={{ pointerEvents: "none", textAlign: "center" }}>
          <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 36, color: "rgba(255,255,255,0.94)", textShadow: "0 2px 14px rgba(0,0,0,0.6), inset 0 -1px 0 rgba(255,255,255,0.04)", fontWeight: 600 }}>
            {/** Dynamic label from image context - simplified */}
            {["Neural Intelligence", "Embedded Intelligence", "Spatial Perception", "Data Intelligence"][active]}
          </div>
        </div>
      </div>

      {/* Control Dock: glassmorphism pill */}
      <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: 22, display: "flex", alignItems: "center", gap: 12, padding: "8px 14px", background: "rgba(255,255,255,0.06)", backdropFilter: "blur(8px)", borderRadius: 999, border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 6px 18px rgba(0,0,0,0.3)" }}>
        <img src={IMAGES[active]} alt="thumb" style={{ width: 56, height: 40, objectFit: "cover", borderRadius: 8, border: "1px solid rgba(255,255,255,0.06)" }} />
        <div style={{ color: "rgba(255,255,255,0.95)", fontWeight: 600, fontSize: 14, fontFamily: "DM Sans, sans-serif" }}>Project / Category</div>
        <div style={{ width: 1, height: 28, background: "rgba(255,255,255,0.06)" }} />
        <button aria-label="Prev" onClick={() => setActive((i) => (i - 1 + IMAGES.length) % IMAGES.length)} style={pillButtonStyle}>◀</button>
        <button aria-label="Next" onClick={() => setActive((i) => (i + 1) % IMAGES.length)} style={pillButtonStyle}>▶</button>
        <button aria-label="autoplay" onClick={() => setPlaying((p) => !p)} style={{ ...pillButtonStyle, fontSize: 13 }}>{playing ? "⏸" : "▶"}</button>
      </div>
    </div>
  );
}

const pillButtonStyle: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "rgba(255,255,255,0.95)",
  padding: "6px 10px",
  borderRadius: 8,
  fontSize: 14,
  cursor: "pointer",
};
