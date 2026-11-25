"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useLiteMode, useWebGLSupport } from "@/hooks/useWebGL";
import { useOnScreen } from "@/hooks/useInView";
import { ThreeErrorBoundary } from "@/components/three/ThreeErrorBoundary";
import type { HeroCanvasProps } from "@/components/three/hero/HeroCanvas";

// three.js is browser-only and heavy: load it after the page, never on the server
const HeroCanvas = dynamic(() => import("@/components/three/hero/HeroCanvas"), { ssr: false, loading: () => null });

type StageProps = Omit<HeroCanvasProps, "active" | "lite" | "still" | "onReady" | "onError"> & { light: string };

/**
 * Background layer of the hero: the 3D scene when WebGL is available, otherwise a still glow in the active
 * room's light. The scene fades in only once the hand has been sculpted, so there is never a half-built frame.
 */
export function HeroStage({ light, ...props }: StageProps) {
  const supported = useWebGLSupport();
  const lite = useLiteMode();
  const still = !!useReducedMotion();
  const { ref, active } = useOnScreen<HTMLDivElement>();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const show3D = supported === true && !failed;

  return (
    <div ref={ref} aria-hidden className="absolute inset-x-0 top-0 h-[100svh] md:bottom-0 md:h-auto">
      {/* fallback / loading backdrop: same colours as the scene, so the swap is invisible */}
      <div
        className="absolute inset-0 transition-[background] duration-700"
        style={{
          background: `radial-gradient(38% 46% at ${props.side === "right" ? "70%" : "30%"} 42%, color-mix(in oklab, ${light} 22%, transparent), transparent 70%),
            radial-gradient(50% 60% at 18% 30%, rgb(76 36 160 / 0.35), transparent 70%),
            radial-gradient(45% 55% at 80% 75%, rgb(27 42 138 / 0.35), transparent 70%), #05060f`,
        }}
      />
      {show3D && (
        <ThreeErrorBoundary fallback={null} onError={onError}>
          <div className={`absolute inset-0 transition-opacity duration-[1400ms] ${ready ? "opacity-100" : "opacity-0"}`}>
            <HeroCanvas {...props} active={active} lite={lite} still={still} onReady={onReady} onError={onError} />
          </div>
        </ThreeErrorBoundary>
      )}
      {/* phones: the stage ends at the first screen, so fade the forearm out instead of cutting it */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-void to-transparent md:hidden" />
    </div>
  );
}
