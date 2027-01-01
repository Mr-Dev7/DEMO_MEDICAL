"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, Component, type ReactNode } from "react";

const Hero3DScene = dynamic(() => import("./Hero3DScene"), {
  ssr: false,
  loading: () => (
    <img
      src="/images/hero-fallback.svg"
      alt="PharmaWeb healthcare illustration"
      className="h-full w-full object-contain"
    />
  ),
});

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function canUseWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export function Hero3DWrapper() {
  const [enable3D, setEnable3D] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isLowPower =
        typeof navigator !== "undefined" &&
        "hardwareConcurrency" in navigator &&
        navigator.hardwareConcurrency <= 2;

      if (!prefersReduced && !isLowPower && canUseWebGL()) {
        setEnable3D(true);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const fallback = (
    <img
      src="/images/hero-fallback.svg"
      alt="PharmaWeb healthcare capsule illustration"
      className="h-full w-full object-contain"
    />
  );

  return (
    <div className="relative h-[280px] sm:h-[340px] lg:h-[380px] w-full">
      {enable3D && !contextLost ? (
        <SceneErrorBoundary fallback={fallback}>
          <Hero3DScene onContextLost={() => setContextLost(true)} />
        </SceneErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
