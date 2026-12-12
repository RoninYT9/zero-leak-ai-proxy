"use client";

import { useMemo, useState } from "react";
import { Download, ShieldCheck } from "lucide-react";
import { redact } from "@/lib/redactor";
import { SAMPLE_PRESETS, type SamplePreset } from "@/lib/presets";
import RawInputPanel from "@/components/RawInputPanel";
import NetworkProofPanel from "@/components/NetworkProofPanel";
import RehydratedPanel, {
  type ResponseViewMode,
} from "@/components/RehydratedPanel";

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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
        {/* Top Header Bar */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-xl bg-slate-900/70 backdrop-blur-md border border-slate-800/90 ring-1 ring-white/10 px-4 py-3.5">
          {/* Left: Brand */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-100">
                Zero-Leak AI Proxy
              </h1>
              <p className="text-xs text-slate-400">
                Client-Side PII Firewall
              </p>
            </div>
          </div>

          {/* Center/Right: Live Privacy Metrics Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-400">
              <span
                className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"
                aria-hidden="true"
              />
              Shield Active
            </span>

            <span className="inline-flex items-center rounded-full bg-slate-950/70 border border-slate-800 px-3 py-1 text-xs font-mono text-slate-300 tabular-nums">
              {entitiesMaskedCount}{" "}
              {entitiesMaskedCount === 1 ? "Entity" : "Entities"} Masked
            </span>

            <span className="inline-flex items-center rounded-full bg-slate-950/70 border border-slate-800 px-3 py-1 text-xs font-mono text-emerald-400 tabular-nums">
              0 Bytes Raw PII Sent
            </span>

            <button
              type="button"
              onClick={handleExportAudit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Audit JSON
            </button>
          </div>
        </header>

        {/* Sample Presets Bar */}
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs font-medium text-slate-400 mr-1">
            Try a Sample:
          </span>
          {SAMPLE_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer border ${
                  isActive
                    ? "bg-slate-800 border-slate-600 text-slate-100 ring-1 ring-white/10"
                    : "bg-slate-900/70 border-slate-800/90 text-slate-300 hover:border-slate-700 hover:text-slate-100"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Main 3-Column "Glass Box" Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 items-stretch">
          <RawInputPanel
            value={rawInput}
            onChange={handleInputChange}
            entities={redaction.entities}
            isLoading={isLoading}
            onSubmit={handleSend}
          />

          <NetworkProofPanel sanitizedPrompt={redaction.sanitizedText} />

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
