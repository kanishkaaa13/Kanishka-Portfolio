import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";

const vertexShader = `
uniform float uTime;
uniform float uPixelRatio;
uniform vec2 uMouse;
attribute float aRand;
varying float vH;
varying float vAlpha;
varying float vRand;

void main() {
  vec3 p = position;
  float t = uTime;
  float h = 1.1 * sin(p.x * 0.55 + t * 0.35) * cos(p.z * 0.6 - t * 0.25);
  h += 0.55 * sin(p.x * 1.3 - t * 0.5 + p.z * 0.8);
  h += 0.25 * sin(p.x * 2.7 + p.z * 2.1 + t * 0.9);
  h += 0.45 * exp(-0.3 * p.x * p.x - 0.5 * p.z * p.z);
  float mouseDistance = distance(p.xz, uMouse);
  h += 0.24 * sin(mouseDistance * 7.0 - t * 3.2) * exp(-0.5 * mouseDistance * mouseDistance);

  float edge = (1.0 - smoothstep(3.5, 6.0, abs(p.x)))
    * (1.0 - smoothstep(1.6, 3.6, abs(p.z)));
  h *= edge;
  p.y = h;
  vH = h;
  vAlpha = edge * (0.35 + 0.65 * aRand);
  vRand = aRand;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (1.6 + aRand * 1.4) * uPixelRatio * (8.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

const fragmentShader = `
varying float vH;
varying float vAlpha;
varying float vRand;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = (1.0 - smoothstep(0.0, 0.5, d)) * vAlpha;

  vec3 purple = vec3(0.48, 0.35, 0.94);
  vec3 blue = vec3(0.29, 0.48, 1.0);
  vec3 cyan = vec3(0.43, 0.88, 1.0);
  float k = clamp((vH + 1.2) / 2.4, 0.0, 1.0);
  vec3 col = mix(purple, blue, smoothstep(0.0, 0.5, k));
  col = mix(col, cyan, smoothstep(0.55, 1.0, k));
  float sparkle = smoothstep(0.998, 1.0, vRand);
  col = mix(col, vec3(1.0), sparkle);
  gl_FragColor = vec4(col, a);
}
`;

function Wave({ mobile }: { mobile: boolean }) {
  const { camera, gl } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const pointer = useRef({ x: 0, y: 0, mouse: new THREE.Vector2(1000, 1000) });
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const data = useMemo(() => {
    const columns = mobile ? 60 : 180;
    const rows = mobile ? 75 : 110;
    const positions = new Float32Array(columns * rows * 3);
    const randoms = new Float32Array(columns * rows);

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const index = row * columns + column;
        positions[index * 3] = (column / (columns - 1)) * 12 - 6;
        positions[index * 3 + 1] = 0;
        positions[index * 3 + 2] = (row / (rows - 1)) * 7 - 3.5;
        randoms[index] = Math.random();
      }
    }

    return { positions, randoms };
  }, [mobile]);

  const geometry = useMemo(() => {
    const result = new THREE.BufferGeometry();
    result.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    result.setAttribute("aRand", new THREE.BufferAttribute(data.randoms, 1));
    return result;
  }, [data]);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uMouse: { value: new THREE.Vector2(1000, 1000) },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  useEffect(() => {
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const canvas = gl.domElement;
    const mousePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      const inside = event.clientX >= bounds.left && event.clientX <= bounds.right
        && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (!inside) {
        pointer.current.x = 0;
        pointer.current.y = 0;
        pointer.current.mouse.set(1000, 1000);
        return;
      }

      const ndc = new THREE.Vector2(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      pointer.current.x = ndc.x;
      pointer.current.y = ndc.y;
      raycaster.setFromCamera(ndc, camera);
      const point = raycaster.ray.intersectPlane(mousePlane, new THREE.Vector3());
      const object = pointsRef.current;
      if (point && object) {
        object.updateWorldMatrix(true, false);
        object.worldToLocal(point);
        pointer.current.mouse.set(point.x, point.z);
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      geometry.dispose();
      material.dispose();
    };
  }, [camera, geometry, gl, material, raycaster]);

  useFrame(({ clock }, delta) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    (material.uniforms.uMouse.value as THREE.Vector2).copy(pointer.current.mouse);
    const points = pointsRef.current;
    if (points) {
      points.rotation.x = THREE.MathUtils.damp(points.rotation.x, -0.15 + pointer.current.y * 0.1, 5, delta);
      points.rotation.y = THREE.MathUtils.damp(points.rotation.y, pointer.current.x * 0.1, 5, delta);
    }
  });

  return <points
    ref={pointsRef}
    geometry={geometry}
    material={material}
    rotation={[-0.15, 0, 0.18]}
    scale={mobile ? [0.28, 1, 1] : [0.82, 1, 1]}
  />;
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
    size.addEventListener("change", resize);
    motion.addEventListener("change", motionChange);

    try {
      const canvas = document.createElement("canvas");
      setWebgl(!!(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setWebgl(false);
    }

    return () => {
      size.removeEventListener("change", resize);
      motion.removeEventListener("change", motionChange);
    };
  }, []);

  if (reduced || !webgl) return <div className="hero-particle-static" aria-hidden="true" />;

  return <div className="hero-particle-field" aria-hidden="true">
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 2.2, 9], fov: 45 }}
      gl={{ alpha: true, antialias: false }}
      fallback={<div className="hero-particle-static" aria-hidden="true" />}
      onCreated={({ gl, setFrameloop }) => {
        gl.setClearColor(0x000000, 0);
        setFrameloop("never");
      }}
    >
      <Wave mobile={mobile} />
      <SceneVisibility />
    </Canvas>
  </div>;
}

function SceneVisibility() {
  const { gl, setFrameloop } = useThree();

  useEffect(() => {
    let inView = false;
    const updateFrameloop = () => setFrameloop(inView && !document.hidden ? "always" : "never");
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateFrameloop();
    });
    observer.observe(gl.domElement);
    document.addEventListener("visibilitychange", updateFrameloop);
    updateFrameloop();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateFrameloop);
      setFrameloop("never");
    };
  }, [gl, setFrameloop]);

  return null;
}
