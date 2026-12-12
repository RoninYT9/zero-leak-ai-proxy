"use client";

import { useState } from "react";
import { Check, Copy, Radio, Search } from "lucide-react";

interface NetworkProofPanelProps {
  sanitizedPrompt: string;
}

const TOKEN_SPLIT_REGEX = /(\[[A-Z]+_\d+\])/g;
const TOKEN_EXACT_REGEX = /^\[[A-Z]+_\d+\]$/;

export default function NetworkProofPanel({
  sanitizedPrompt,
}: NetworkProofPanelProps) {
  const [copied, setCopied] = useState(false);

  const wirePayloadJson = JSON.stringify(
    { sanitizedPrompt },
    null,
    2
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(wirePayloadJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const parts = wirePayloadJson.split(TOKEN_SPLIT_REGEX);

  return (
    <section
      aria-label="Sanitized Wire Payload"
      className="flex flex-col rounded-xl bg-slate-900/70 backdrop-blur-md border border-slate-800/90 ring-1 ring-white/10 shadow-2xl shadow-black/40 overflow-hidden"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono text-slate-500 tabular-nums">02</span>
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight truncate">
            Sanitized Wire Payload
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
            <Radio className="w-3 h-3" aria-hidden="true" />
            Sent to API
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy wire payload JSON"
            title="Copy wire payload JSON"
            className="inline-flex items-center justify-center rounded-md border border-slate-800 bg-slate-950/60 p-1.5 text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* JSON Wire Payload Viewer */}
      <div className="flex-1 flex flex-col p-4 gap-3 min-h-[260px]">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span>POST /api/proxy</span>
          <span>application/json</span>
        </div>

        <div className="flex-1 rounded-lg bg-slate-950/80 border border-slate-800/90 p-3.5 overflow-auto max-h-[380px]">
          <pre className="font-mono text-xs leading-relaxed text-slate-300 whitespace-pre-wrap break-words">
            {parts.map((part, index) =>
              TOKEN_EXACT_REGEX.test(part) ? (
                <span
                  key={`${part}-${index}`}
                  className="inline-block rounded bg-amber-500/15 border border-amber-500/30 px-1 py-0.5 text-amber-300 font-semibold"
                >
                  {part}
                </span>
              ) : (
                <span key={index}>{part}</span>
              )
            )}
          </pre>
        </div>

        {/* Footer Callout */}
        <div className="mt-auto flex items-center gap-2 rounded-lg bg-slate-950/50 border border-slate-800/70 px-3 py-2 text-xs text-slate-400">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span>
            Tip: Open Chrome DevTools →{" "}
            <code className="font-mono text-slate-300">Network</code> →{" "}
            <code className="font-mono text-slate-300">proxy</code> to verify 0 raw PII.
          </span>
        </div>
      </div>
    </section>
  );
}
