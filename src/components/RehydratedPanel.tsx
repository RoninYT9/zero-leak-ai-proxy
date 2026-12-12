"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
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

  const renderTokenText = (text: string, keyPrefix: string) => {
    const parts = text.split(TOKEN_SPLIT_REGEX);
    return parts.map((part, index) => {
      if (!TOKEN_EXACT_REGEX.test(part)) {
        return <span key={`${keyPrefix}-t-${index}`}>{part}</span>;
      }

      if (viewMode === "raw") {
        return (
          <span
            key={`${keyPrefix}-${part}-${index}`}
            className="inline-block rounded bg-amber-500/10 border border-amber-500/25 px-1 font-mono text-xs text-amber-300 font-medium"
          >
            {part}
          </span>
        );
      }

      const originalValue = tokenToValue[part];
      if (originalValue === undefined) {
        return (
          <span
            key={`${keyPrefix}-${part}-${index}`}
            className="inline-block rounded bg-zinc-800 px-1 font-mono text-xs text-zinc-400"
          >
            {part}
          </span>
        );
      }

      return (
        <span
          key={`${keyPrefix}-${part}-${index}`}
          title={`Restored locally from ${part}`}
          className="underline decoration-emerald-400/70 decoration-1 underline-offset-4 text-emerald-400 font-medium"
        >
          {originalValue}
        </span>
      );
    });
  };

  const renderInlineMarkdown = (line: string, keyPrefix: string) => {
    const segments = line.split(/(\*\*[^*]+?\*\*)/g);
    return segments.map((segment, index) => {
      if (
        segment.length > 4 &&
        segment.startsWith("**") &&
        segment.endsWith("**")
      ) {
        return (
          <strong
            key={`${keyPrefix}-b-${index}`}
            className="font-semibold text-zinc-100"
          >
            {renderTokenText(segment.slice(2, -2), `${keyPrefix}-b-${index}`)}
          </strong>
        );
      }
      return (
        <span key={`${keyPrefix}-s-${index}`}>
          {renderTokenText(segment, `${keyPrefix}-s-${index}`)}
        </span>
      );
    });
  };

  const renderResponseContent = () => {
    if (!sanitizedResponse) return null;

    const lines = sanitizedResponse.split(/\r?\n/);
    const blocks: Array<
      | { type: "list"; items: string[] }
      | { type: "paragraph"; text: string }
      | { type: "spacer" }
    > = [];

    for (const line of lines) {
      const bulletMatch = line.match(/^\s*[-*]\s+(.*)$/);
      if (bulletMatch) {
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && lastBlock.type === "list") {
          lastBlock.items.push(bulletMatch[1]);
        } else {
          blocks.push({ type: "list", items: [bulletMatch[1]] });
        }
      } else if (line.trim() === "") {
        blocks.push({ type: "spacer" });
      } else {
        blocks.push({ type: "paragraph", text: line });
      }
    }

    return (
      <div className="text-[13px] leading-relaxed text-zinc-200 break-words font-sans space-y-1.5">
        {blocks.map((block, blockIndex) => {
          if (block.type === "spacer") {
            return <div key={`sp-${blockIndex}`} className="h-1.5" />;
          }

          if (block.type === "list") {
            return (
              <ul key={`ul-${blockIndex}`} className="space-y-1.5 pl-1">
                {block.items.map((item, itemIndex) => (
                  <li
                    key={`li-${blockIndex}-${itemIndex}`}
                    className="flex items-start gap-2"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 w-1 h-1 rounded-full bg-zinc-500 shrink-0"
                    />
                    <span className="flex-1 min-w-0">
                      {renderInlineMarkdown(
                        item,
                        `li-${blockIndex}-${itemIndex}`
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            );
          }

          return (
            <p key={`p-${blockIndex}`}>
              {renderInlineMarkdown(block.text, `p-${blockIndex}`)}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <section
      aria-label="AI Response"
      className="flex flex-col h-full min-h-0 bg-[#111113] overflow-hidden"
    >
      {/* Flush Panel Header */}
      <div className="h-10 flex items-center justify-between gap-2 px-3.5 border-b border-zinc-800/80 bg-[#111113] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
          <h2 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 truncate">
            03 / AI Response
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Segmented View Toggle */}
          <div
            role="group"
            aria-label="Response view mode"
            className="inline-flex items-center rounded-md bg-[#0c0c0e] border border-zinc-800/80 p-0.5 text-[11px]"
          >
            <button
              type="button"
              onClick={() => onViewModeChange("rehydrated")}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-medium transition-colors cursor-pointer ${
                viewMode === "rehydrated"
                  ? "bg-zinc-800 text-emerald-400"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Eye className="w-3 h-3" aria-hidden="true" />
              Re-hydrated
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("raw")}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-medium transition-colors cursor-pointer ${
                viewMode === "raw"
                  ? "bg-zinc-800 text-amber-300"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <EyeOff className="w-3 h-3" aria-hidden="true" />
              Raw Tokens
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!sanitizedResponse}
            aria-label="Copy AI response"
            title="Copy AI response"
            className="inline-flex items-center justify-center rounded-md border border-zinc-800/80 bg-[#0c0c0e] p-1 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
      <div className="flex-1 min-h-0 flex flex-col p-3.5">
        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-md bg-rose-500/10 border border-rose-500/25 p-3 text-xs text-rose-400 shrink-0"
          >
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="font-medium text-rose-300">Proxy Request Failed</p>
              <p className="text-rose-400/90 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2.5 rounded-md bg-[#0c0c0e] border border-zinc-800/80 p-6 text-center">
            <Loader2 className="w-4 h-4 text-zinc-400 animate-spin" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-xs font-medium text-zinc-200">
                Awaiting sanitized response...
              </p>
              <p className="text-[11px] font-mono text-zinc-500">
                Only placeholder tokens left this browser.
              </p>
            </div>
          </div>
        ) : sanitizedResponse ? (
          <div className="flex-1 min-h-0 flex flex-col gap-2.5">
            <div className="flex-1 min-h-0 rounded-md bg-[#0c0c0e] border border-zinc-800/80 p-3.5 overflow-auto">
              {renderResponseContent()}
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono px-0.5 shrink-0">
              {viewMode === "rehydrated" ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Tokens restored locally in browser.
                </span>
              ) : (
                <span className="text-amber-300">
                  Showing exact tokens returned by Gemini.
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <ShieldCheck className="w-6 h-6 text-zinc-600 mb-3" aria-hidden="true" />
            <p className="text-xs font-medium text-zinc-300 mb-1">
              Ready for Zero-Leak Inference
            </p>
            <p className="text-[11px] text-zinc-500 max-w-xs mb-6">
              Submit a prompt to inspect the sanitized response and toggle local token restoration.
            </p>

            {/* Minimal Horizontal 3-Step Pipeline Schematic */}
            <div className="w-full max-w-sm flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              <div className="flex flex-col items-center gap-1 shrink-0">
                <span className="rounded border border-zinc-800 bg-[#0c0c0e] px-2 py-1 text-zinc-300">
                  01 Redact
                </span>
              </div>
              <div className="h-px flex-1 bg-zinc-800" aria-hidden="true" />
              <div className="flex flex-col items-center gap-1 shrink-0">
                <span className="rounded border border-zinc-800 bg-[#0c0c0e] px-2 py-1 text-zinc-300">
                  02 Proxy
                </span>
              </div>
              <div className="h-px flex-1 bg-zinc-800" aria-hidden="true" />
              <div className="flex flex-col items-center gap-1 shrink-0">
                <span className="rounded border border-zinc-800 bg-[#0c0c0e] px-2 py-1 text-zinc-300">
                  03 Restore
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
