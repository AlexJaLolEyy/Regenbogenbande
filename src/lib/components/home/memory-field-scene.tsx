"use client";

import { Image as MemoryPlaneImage } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { type Group } from "three";

const PLANE_COUNT = 24;
const Z_SPAN = 16;
const LOOP_SEC = 44;
const MAX_TILT = 0.07;

type PlaneSpec = {
  url: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  phase: number;
};

function mulberry(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function buildSpecs(urls: string[]): PlaneSpec[] {
  return Array.from({ length: PLANE_COUNT }, (_, i) => ({
    url: urls[i % urls.length]!,
    x: (mulberry(i * 3) - 0.5) * 14,
    y: (mulberry(i * 5 + 1) - 0.5) * 8,
    z: (mulberry(i * 7 + 2) - 0.5) * Z_SPAN,
    scale: 1.4 + mulberry(i * 11) * 1.2,
    phase: mulberry(i * 13),
  }));
}

function SceneFog() {
  const [color, setColor] = useState("#EAE8E3");
  useEffect(() => {
    const apply = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
      setColor(raw || "#EAE8E3");
    };
    apply();
    const obs = new MutationObserver(apply);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return <fog attach="fog" args={[color, 6, 22]} />;
}

function Planes({ urls }: { urls: string[] }) {
  const root = useRef<Group>(null);
  const specs = useMemo(() => buildSpecs(urls), [urls]);
  const shells = useRef<(Group | null)[]>([]);

  useFrame((state, delta) => {
    const g = root.current;
    if (!g) return;
    g.rotation.x += (state.pointer.y * MAX_TILT - g.rotation.x) * Math.min(1, delta * 4);
    g.rotation.y += (state.pointer.x * MAX_TILT - g.rotation.y) * Math.min(1, delta * 4);
    const t = (state.clock.elapsedTime % LOOP_SEC) / LOOP_SEC;
    specs.forEach((spec, i) => {
      const shell = shells.current[i];
      if (!shell) return;
      const progress = (t + spec.phase) % 1;
      shell.position.z = spec.z + (progress - 0.5) * Z_SPAN * 0.35;
    });
  });

  return (
    <group ref={root}>
      {specs.map((spec, i) => (
        <group
          key={i}
          ref={(el) => {
            shells.current[i] = el;
          }}
          position={[spec.x, spec.y, spec.z]}
        >
          <MemoryPlaneImage
            url={spec.url}
            scale={[spec.scale * 1.4, spec.scale]}
            radius={0.14}
            transparent
            opacity={0.88}
            toneMapped={false}
          />
        </group>
      ))}
    </group>
  );
}

export default function MemoryFieldScene({ urls, active }: { urls: string[]; active: boolean }) {
  return (
    <Canvas
      className="h-full w-full"
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 11], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <SceneFog />
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 8]} intensity={0.35} />
      <Planes urls={urls} />
    </Canvas>
  );
}