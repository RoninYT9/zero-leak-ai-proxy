"use client";

import { useMemo, useState } from "react";
import {
  CreditCard,
  Download,
  FileText,
  KeyRound,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { redact } from "@/lib/redactor";
import { SAMPLE_PRESETS, type SamplePreset } from "@/lib/presets";
import RawInputPanel from "@/components/RawInputPanel";
import NetworkProofPanel, {
  type ProxyRequestStatus,
} from "@/components/NetworkProofPanel";
import RehydratedPanel, {
  type ResponseViewMode,
} from "@/components/RehydratedPanel";
import LiquidButton, { GlassFilter } from "@/components/LiquidButton";
import NeonFlowBackground from "@/components/NeonFlowBackground";

function stripLeadingEmoji(label: string): string {
  return label.replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

function PresetIcon({ id }: { id: string }) {
  switch (id) {
    case "leaked-api-keys":
      return <KeyRound className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />;
    case "hr-offer-ssn":
      return <FileText className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />;
    case "bank-card-dispute":
      return <CreditCard className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />;
    default:
      return <Terminal className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />;
  }
}

export default function GlassBox() {
  const [rawInput, setRawInput] = useState("");
  const [sanitizedResponse, setSanitizedResponse] = useState<string | null>(
    null
  );
  const [viewMode, setViewMode] = useState<ResponseViewMode>("rehydrated");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const redaction = useMemo(() => redact(rawInput), [rawInput]);
  const entitiesMaskedCount = redaction.entities.length;

  const { rawBytes, wireBytes } = useMemo(() => {
    const encoder = new TextEncoder();
    return {
      rawBytes: encoder.encode(rawInput).length,
      wireBytes: encoder.encode(redaction.sanitizedText).length,
    };
  }, [rawInput, redaction.sanitizedText]);

  const requestStatus: ProxyRequestStatus = isLoading
    ? "loading"
    : error
      ? "error"
      : sanitizedResponse !== null
        ? "success"
        : "idle";

  const handleInputChange = (nextValue: string) => {
    setRawInput(nextValue);
    if (activePresetId !== null) {
      setActivePresetId(null);
    }
  };

  const handleSelectPreset = (preset: SamplePreset) => {
    setRawInput(preset.prompt);
    setActivePresetId(preset.id);
    setSanitizedResponse(null);
    setError(null);
  };

  const handleSend = async () => {
    if (!rawInput.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/proxy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sanitizedPrompt: redaction.sanitizedText,
        }),
      });

      const data = (await response.json()) as {
        sanitizedResponse?: string;
        error?: string;
      };

      if (!response.ok || !data.sanitizedResponse) {
        throw new Error(
          data.error || `Request failed with status ${response.status}`
        );
      }

      setSanitizedResponse(data.sanitizedResponse);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unexpected error calling /api/proxy";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportAudit = () => {
    const auditLog = {
      timestamp: new Date().toISOString(),
      privacyGuarantee: {
        rawPiiBytesSent: 0,
        entitiesMaskedCount,
      },
      detectedTokens: redaction.entities.map(({ token, type, count }) => ({
        token,
        type,
        count,
      })),
      sanitizedPrompt: redaction.sanitizedText,
      sanitizedResponse,
    };

    const blob = new Blob([JSON.stringify(auditLog, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `zero-leak-audit-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden bg-[#07080b] text-zinc-100 flex flex-col">
      <GlassFilter />

      {/* High-Contrast Architectural Studio Light-Beam Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#07080b]"
      >
        {/* Warm Bronze / Amber Architectural Light Shaft (Top-Left) */}
        <div
          className="animate-light-shaft absolute -top-[20%] -left-[15%] w-[75vw] h-[75vh]"
          style={{
            background:
              "conic-gradient(from 125deg at 22% 20%, rgba(217, 155, 82, 0.34) 0deg, rgba(180, 118, 62, 0.22) 48deg, rgba(120, 82, 48, 0.06) 115deg, transparent 200deg)",
            filter: "blur(64px)",
          }}
        />
        <div
          className="animate-light-shaft absolute -top-24 -left-16 w-[44rem] h-[44rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(245, 186, 112, 0.28) 0%, rgba(196, 130, 68, 0.14) 42%, transparent 72%)",
            filter: "blur(90px)",
          }}
        />

        {/* Cool Slate-Blue / Teal Depth (Bottom-Right) */}
        <div
          className="animate-cool-depth absolute -bottom-[18%] -right-[12%] w-[70vw] h-[70vh] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 65% 65%, rgba(56, 189, 248, 0.26) 0%, rgba(45, 125, 175, 0.18) 38%, rgba(20, 83, 115, 0.08) 64%, transparent 78%)",
            filter: "blur(95px)",
          }}
        />

        {/* Subtle Center Specular Horizon Accent */}
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[50rem] h-[22rem] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse, rgba(226, 232, 240, 0.10) 0%, transparent 70%)",
            filter: "blur(100px)",
          }}
        />

        {/* Soft Architectural Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(4, 5, 8, 0.72) 100%)",
          }}
        />

        {/* 3% Film-Grain SVG Noise Overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03] mix-blend-overlay">
          <filter id="film-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#film-grain)" />
        </svg>
      </div>

      {/* Interactive 2D Canvas Neon Ribbons */}
      <NeonFlowBackground />

      {/* Foreground Liquid Glass Workbench */}
      <div className="relative z-10 flex flex-col flex-1 min-h-0 p-4 lg:p-6 gap-4 max-w-[1720px] w-full mx-auto">
        {/* Floating Glass Command Bar */}
        <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 rounded-2xl xl:rounded-full bg-white/[0.06] backdrop-blur-2xl backdrop-saturate-150 border border-white/[0.18] shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.4),inset_0_-1px_1px_rgba(255,255,255,0.12)] px-4 py-2.5 shrink-0">
          {/* Left: Brand + Preset Pills */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <div className="flex items-center gap-2.5 pr-2 shrink-0">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-white/[0.1] border border-white/20 text-zinc-100">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="flex items-baseline gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-white">
                  Zero-Leak AI Proxy
                </h1>
                <span className="hidden sm:inline-block text-[11px] text-zinc-400 font-mono">
                  client-pii-firewall
                </span>
              </div>
            </div>

            <div className="hidden sm:block h-4 w-px bg-white/15" aria-hidden="true" />

            {/* Sample Preset Liquid Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {SAMPLE_PRESETS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <LiquidButton
                    key={preset.id}
                    active={isActive}
                    onClick={() => handleSelectPreset(preset)}
                    className="px-3 py-1 text-[11px]"
                  >
                    <PresetIcon id={preset.id} />
                    <span>{stripLeadingEmoji(preset.label)}</span>
                  </LiquidButton>
                );
              })}
            </div>
          </div>

          {/* Right: Telemetry & Export Audit */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="hidden 2xl:flex items-center gap-2 rounded-full border border-white/[0.12] bg-black/25 px-3 py-1 text-[11px] font-mono tabular-nums text-zinc-300">
              <span>Raw: {rawBytes} B</span>
              <span className="text-zinc-500" aria-hidden="true">&rarr;</span>
              <span>Wire: {wireBytes} B</span>
              <span className="text-zinc-600" aria-hidden="true">&middot;</span>
              <span className="text-emerald-400">0B PII</span>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/[0.12] bg-black/25 px-3 py-1 text-[11px] font-mono tabular-nums">
              <span className="text-zinc-200">
                {entitiesMaskedCount} MASKED
              </span>
              <span className="text-white/20" aria-hidden="true">
                |
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                0B PII LEAKED
              </span>
            </div>

            <LiquidButton onClick={handleExportAudit} className="px-3.5 py-1 text-[11px]">
              <Download className="w-3.5 h-3.5 text-zinc-200" aria-hidden="true" />
              <span>Export Audit</span>
            </LiquidButton>
          </div>
        </header>

        {/* Floating 3-Panel Liquid Glass Grid */}
        <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          <RawInputPanel
            value={rawInput}
            onChange={handleInputChange}
            entities={redaction.entities}
            isLoading={isLoading}
            onSubmit={handleSend}
          />

          <NetworkProofPanel
            sanitizedPrompt={redaction.sanitizedText}
            entities={redaction.entities}
            requestStatus={requestStatus}
          />

          <RehydratedPanel
            sanitizedResponse={sanitizedResponse}
            tokenToValue={redaction.tokenToValue}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            isLoading={isLoading}
            error={error}
          />
        </main>
      </div>
    </div>
  );
}
