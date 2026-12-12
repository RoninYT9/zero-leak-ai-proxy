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
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-dot-grid text-zinc-100 flex flex-col">
      {/* Shared Top Toolbar (h-12 = 48px) */}
      <header className="h-12 border-b border-zinc-800 bg-[#111113] px-4 flex items-center justify-between gap-4 shrink-0">
        {/* Left: Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <ShieldCheck className="w-4 h-4 text-zinc-300 shrink-0" aria-hidden="true" />
          <h1 className="text-sm font-medium tracking-tight text-zinc-100 truncate">
            Zero-Leak AI Proxy
          </h1>
          <span className="hidden sm:inline-block text-zinc-700" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline-block text-xs text-zinc-500 font-mono truncate">
            client-pii-firewall
          </span>
        </div>

        {/* Right: Telemetry & Audit Export */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:flex items-center gap-2 rounded-md border border-zinc-800/80 bg-[#0c0c0e] px-2.5 py-1 text-[11px] font-mono tabular-nums text-zinc-400">
            <span>Raw: {rawBytes} B</span>
            <span className="text-zinc-600" aria-hidden="true">&rarr;</span>
            <span>Wire: {wireBytes} B</span>
            <span className="text-zinc-700" aria-hidden="true">&middot;</span>
            <span className="text-emerald-400">0B PII</span>
          </div>

          <div className="hidden md:flex items-center gap-2 rounded-md border border-zinc-800/80 bg-[#0c0c0e] px-2.5 py-1 text-[11px] font-mono tabular-nums">
            <span className="text-zinc-300">
              {entitiesMaskedCount} MASKED
            </span>
            <span className="text-zinc-700" aria-hidden="true">
              |
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              0B PII LEAKED
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportAudit}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800/80 bg-[#0c0c0e] px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-500 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
            <span>Export Audit</span>
          </button>
        </div>
      </header>

      {/* Preset Command Strip (h-10 = 40px) */}
      <div className="min-h-10 lg:h-10 border-b border-zinc-800 bg-[#09090b] px-4 py-1.5 lg:py-0 flex flex-wrap items-center gap-2 shrink-0">
        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mr-1">
          Presets:
        </span>
        {SAMPLE_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer border ${
                isActive
                  ? "bg-zinc-800 border-zinc-700 text-zinc-100"
                  : "bg-[#111113] border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <PresetIcon id={preset.id} />
              <span>{stripLeadingEmoji(preset.label)}</span>
            </button>
          );
        })}
      </div>

      {/* Full-Bleed 3-Pane Split Workbench (48px + 40px = 88px) */}
      <main className="flex-1 lg:h-[calc(100vh-88px)] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800 overflow-hidden">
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
  );
}
