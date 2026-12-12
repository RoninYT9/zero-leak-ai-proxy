"use client";

import { useEffect, useRef } from "react";

interface TubesInstance {
  dispose?: () => void;
}

interface TubesCursorOptions {
  tubes: {
    colors: string[];
    lights: {
      intensity: number;
      colors: string[];
    };
  };
}

type TubesCursorFactory = (
  canvas: HTMLCanvasElement,
  options: TubesCursorOptions
) => TubesInstance;

interface TubesCursorModule {
  default: TubesCursorFactory;
}

const TUBES_CDN_URL =
  "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js";

const INITIAL_COLORS = ["#10b981", "#06b6d4", "#6366f1"];
const LIGHT_COLORS = ["#34d399", "#22d3ee", "#f59e0b", "#f43f5e"];

export default function NeonFlowBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const appRef = useRef<TubesInstance | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let destroyed = false;

    const initTubes = async () => {
      try {
        const dynamicImport = new Function(
          "u",
          "return import(u)"
        ) as (u: string) => Promise<TubesCursorModule>;

        const mod = await dynamicImport(TUBES_CDN_URL);
        if (destroyed || !canvasRef.current) return;

        const TubesCursor = mod.default;
        if (typeof TubesCursor !== "function") return;

        appRef.current = TubesCursor(canvasRef.current, {
          tubes: {
            colors: INITIAL_COLORS,
            lights: {
              intensity: 160,
              colors: LIGHT_COLORS,
            },
          },
        });
      } catch {
        // Gracefully fall back to the CSS studio gradient if offline or WebGL is unavailable
      }
    };

    void initTubes();

    return () => {
      destroyed = true;
      appRef.current?.dispose?.();
      appRef.current = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 block h-full w-full pointer-events-none opacity-75"
    />
  );
}
