"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, Lightformer, ContactShadows } from "@react-three/drei";
import type { Group } from "three";

function EmeraldCapsule() {
  const groupRef = useRef<Group>(null);
  const elapsedRef = useRef(0);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    const safeDelta = Math.min(delta, 0.1);
    elapsedRef.current += safeDelta;
    groupRef.current.rotation.y += safeDelta * 0.25;
    groupRef.current.rotation.z = Math.sin(elapsedRef.current * 0.6) * 0.08 - 0.45;
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.5}>
      <group ref={groupRef} scale={1.15}>
        {/* Emerald half */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <capsuleGeometry args={[0.55, 0.9, 16, 32]} />
          <meshStandardMaterial color="#047857" roughness={0.22} metalness={0.18} />
        </mesh>
        {/* Crisp white half */}
        <mesh position={[0, -0.55, 0]} castShadow>
          <capsuleGeometry args={[0.548, 0.9, 16, 32]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.08} />
        </mesh>
        {/* Subtle band ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.035, 16, 48]} />
          <meshStandardMaterial color="#10b981" roughness={0.3} metalness={0.4} />
        </mesh>
      </group>
      {/* Decorative floating spheres */}
      <mesh position={[-1.9, 0.9, -0.4]}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshStandardMaterial color="#6ee7b7" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[1.8, -0.7, -0.2]}>
        <sphereGeometry args={[0.24, 24, 24]} />
        <meshStandardMaterial color="#0f766e" roughness={0.28} metalness={0.2} />
      </mesh>
      <mesh position={[1.4, 1.1, -0.8]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color="#059669" roughness={0.2} metalness={0.15} />
      </mesh>
    </Float>
  );
}

export default function Hero3DScene({ onContextLost }: { onContextLost?: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.2], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-label="Decorative 3D pharmacy capsule illustration"
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            onContextLost?.();
          },
          { once: true },
        );
      }}
    >
      {/* Local procedural studio lighting (zero external HDR/CDN fetches) */}
      <ambientLight intensity={0.65} />
      <hemisphereLight args={["#ecfdf5", "#064e3b", 0.55]} />
      <directionalLight position={[5, 6, 4]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-4, -2, 3]} intensity={0.5} color="#a7f3d0" />
      <directionalLight position={[0, 3, -5]} intensity={0.45} color="#d1fae5" />

      <EmeraldCapsule />
      <ContactShadows position={[0, -2.0, 0]} opacity={0.22} scale={6} blur={2.4} far={4} />

      {/* Fully offline procedural environment map using Lightformers */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffffff"
          position={[0, 5, 3]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.4}
          color="#a7f3d0"
          position={[-5, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={6}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#e0f2fe"
          position={[5, 1, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={0.9}
          color="#10b981"
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={8}
        />
      </Environment>
    </Canvas>
  );
}
