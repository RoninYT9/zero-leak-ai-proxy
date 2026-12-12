"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export function GlassFilter() {
  return (
    <svg
      aria-hidden="true"
      className="fixed w-0 h-0 pointer-events-none select-none"
    >
      <defs>
        <filter
          id="liquid-glass-filter"
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.015 0.015"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="1.5" result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

interface LiquidButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

export default function LiquidButton({
  active = false,
  className = "",
  children,
  type = "button",
  ...props
}: LiquidButtonProps) {
  return (
    <button
      type={type}
      {...props}
      className={`relative inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer overflow-hidden backdrop-blur-md backdrop-saturate-150 border shadow-[inset_3px_3px_0.5px_-3.5px_rgba(255,255,255,0.15),inset_-3px_-3px_0.5px_-3.5px_rgba(255,255,255,0.75),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.5),inset_0_0_6px_6px_rgba(255,255,255,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? "bg-white/[0.16] border-white/35 text-white"
          : "bg-white/[0.07] border-white/[0.16] text-zinc-200 hover:bg-white/[0.13] hover:border-white/25 hover:text-white"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-40"
        style={{ backdropFilter: "url(#liquid-glass-filter)" }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {children}
      </span>
    </button>
  );
}
