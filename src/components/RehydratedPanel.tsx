"use client";

import { useState } from "react";
import { AlertTriangle, Check, Copy, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { rehydrate } from "@/lib/redactor";

export type ResponseViewMode = "rehydrated" | "raw";

interface RehydratedPanelProps {
  sanitizedResponse: string | null;
  tokenToValue: Record<string, string>;
  viewMode: ResponseViewMode;
  onViewModeChange: (mode: ResponseViewMode) => void;
  isLoading: boolean;
  error: string | null;
}

const TOKEN_SPLIT_REGEX = /(\[[A-Z]+_\d+\])/g;
const TOKEN_EXACT_REGEX = /^\[[A-Z]+_\d+\]$/;

export default function RehydratedPanel({
  sanitizedResponse,
  tokenToValue,
  viewMode,
  onViewModeChange,
  isLoading,
  error,
}: RehydratedPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!sanitizedResponse) return;
    const textToCopy =
      viewMode === "rehydrated"
        ? rehydrate(sanitizedResponse, tokenToValue)
        : sanitizedResponse;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const renderResponseContent = () => {
    if (!sanitizedResponse) return null;

    const parts = sanitizedResponse.split(TOKEN_SPLIT_REGEX);

    return (
      <div className="text-sm leading-relaxed text-slate-200 whitespace-pre-wrap break-words font-sans">
        {parts.map((part, index) => {
          if (!TOKEN_EXACT_REGEX.test(part)) {
            return <span key={index}>{part}</span>;
          }

          if (viewMode === "raw") {
            return (
              <span
                key={`${part}-${index}`}
                className="inline-block rounded bg-amber-500/15 border border-amber-500/30 px-1 py-0.5 font-mono text-xs text-amber-300 font-semibold"
              >
                {part}
              </span>
            );
          }

          const originalValue = tokenToValue[part];
          if (originalValue === undefined) {
            return (
              <span
                key={`${part}-${index}`}
                className="inline-block rounded bg-slate-800 px-1 py-0.5 font-mono text-xs text-slate-400"
              >
                {part}
              </span>
            );
          }

          return (
            <span
              key={`${part}-${index}`}
              title={`Restored locally from ${part}`}
              className="underline decoration-emerald-400/80 decoration-2 underline-offset-4 text-emerald-300 font-medium"
            >
              {originalValue}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <section
      aria-label="AI Response"
      className="flex flex-col rounded-xl bg-slate-900/70 backdrop-blur-md border border-slate-800/90 ring-1 ring-white/10 shadow-2xl shadow-black/40 overflow-hidden"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono text-slate-500 tabular-nums">03</span>
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight truncate">
            AI Response
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Segmented Toggle */}
          <div
            role="group"
            aria-label="Response view mode"
            className="inline-flex items-center rounded-lg bg-slate-950/80 border border-slate-800 p-0.5 text-[11px]"
          >
            <button
              type="button"
              onClick={() => onViewModeChange("rehydrated")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors cursor-pointer ${
                viewMode === "rehydrated"
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200 border border-transparent"
              }`}
            >
              <Eye className="w-3 h-3" aria-hidden="true" />
              Re-hydrated
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("raw")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors cursor-pointer ${
                viewMode === "raw"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200 border border-transparent"
              }`}
            >
              <EyeOff className="w-3 h-3" aria-hidden="true" />
              Raw AI Tokens
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!sanitizedResponse}
            aria-label="Copy AI response"
            title="Copy AI response"
            className="inline-flex items-center justify-center rounded-md border border-slate-800 bg-slate-950/60 p-1.5 text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Response Body */}
      <div className="flex-1 flex flex-col p-4 min-h-[260px]">
        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300"
          >
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium text-rose-200">Proxy Request Failed</p>
              <p className="text-rose-300/90 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 rounded-lg bg-slate-950/50 border border-slate-800/70 p-6 text-center">
            <Loader2 className="w-5 h-5 text-slate-300 animate-spin" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-200">
                Waiting for sanitized Gemini response…
              </p>
              <p className="text-xs text-slate-500">
                Only placeholder tokens left your browser.
              </p>
            </div>
          </div>
        ) : sanitizedResponse ? (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex-1 rounded-lg bg-slate-950/70 border border-slate-800/90 p-4 overflow-auto max-h-[380px]">
              {renderResponseContent()}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              {viewMode === "rehydrated" ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-400/90">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Tokens restored locally in your browser.
                </span>
              ) : (
                <span className="text-amber-300/90">
                  Showing exact raw tokens returned by Gemini.
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center rounded-lg bg-slate-950/40 border border-dashed border-slate-800/90 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              How the Glass Box Works
            </p>
            <ol className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] text-slate-500 bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 shrink-0">
                  1
                </span>
                <span>
                  Paste a prompt or choose a sample preset in{" "}
                  <strong className="text-slate-200 font-medium">Raw Input</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] text-slate-500 bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 shrink-0">
                  2
                </span>
                <span>
                  Verify all secrets are masked in{" "}
                  <strong className="text-slate-200 font-medium">
                    Sanitized Wire Payload
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] text-slate-500 bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 shrink-0">
                  3
                </span>
                <span>
                  Send to Gemini and toggle{" "}
                  <strong className="text-slate-200 font-medium">
                    Re-hydrated
                  </strong>{" "}
                  vs.{" "}
                  <strong className="text-slate-200 font-medium">
                    Raw AI Tokens
                  </strong>
                  .
                </span>
              </li>
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
