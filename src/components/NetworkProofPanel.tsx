"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, Network } from "lucide-react";
import type { RedactedEntity } from "@/lib/redactor";

export type ProxyRequestStatus = "idle" | "loading" | "success" | "error";

interface NetworkProofPanelProps {
  sanitizedPrompt: string;
  entities: RedactedEntity[];
  requestStatus: ProxyRequestStatus;
}

const TOKEN_SPLIT_REGEX = /(\[[A-Z]+_\d+\])/g;
const TOKEN_EXACT_REGEX = /^\[[A-Z]+_\d+\]$/;

export default function NetworkProofPanel({
  sanitizedPrompt,
  entities,
  requestStatus,
}: NetworkProofPanelProps) {
  const [copied, setCopied] = useState(false);

  const wirePayloadJson = JSON.stringify(
    { sanitizedPrompt },
    null,
    2
  );
  const lines = wirePayloadJson.split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(wirePayloadJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const renderStatusBadge = () => {
    switch (requestStatus) {
      case "success":
        return <span className="text-emerald-400">200 OK</span>;
      case "loading":
        return <span className="text-amber-300">SENDING...</span>;
      case "error":
        return <span className="text-rose-400">ERROR</span>;
      default:
        return <span className="text-zinc-500">READY · STANDBY</span>;
    }
  };

  return (
    <section
      aria-label="Sanitized Wire Payload"
      className="flex flex-col h-full min-h-0 bg-[#111113] overflow-hidden"
    >
      {/* Flush Panel Header */}
      <div className="h-10 flex items-center justify-between gap-2 px-3.5 border-b border-zinc-800/80 bg-[#111113] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Network className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
          <h2 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 truncate">
            02 / Wire Payload
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center rounded-md border border-zinc-800/80 bg-[#0c0c0e] px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            Sent to API
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy wire payload JSON"
            title="Copy wire payload JSON"
            className="inline-flex items-center justify-center rounded-md border border-zinc-800/80 bg-[#0c0c0e] p-1 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-500 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Top 55%: Wire Payload Inspector */}
      <div className="h-[55%] min-h-[200px] flex flex-col bg-[#0c0c0e]">
        {/* Inspector Status Bar */}
        <div className="h-8 px-3.5 border-b border-zinc-800/80 bg-[#111113]/60 flex items-center justify-between gap-2 font-mono text-[11px] text-zinc-400 shrink-0">
          <span className="truncate">
            <span className="text-zinc-200">POST</span> /api/proxy{" "}
            <span className="text-zinc-600">·</span>{" "}
            {renderStatusBadge()}{" "}
            <span className="text-zinc-600">·</span>{" "}
            <span className="text-zinc-500">application/json</span>
          </span>
        </div>

        {/* Code Block with Proper Right-Aligned Gutter */}
        <div className="flex-1 overflow-auto py-2.5 px-2 font-mono text-xs leading-relaxed">
          {lines.map((line, lineIdx) => {
            const parts = line.split(TOKEN_SPLIT_REGEX);
            return (
              <div key={lineIdx} className="flex items-stretch">
                <span
                  aria-hidden="true"
                  className="w-8 pr-3 text-right text-[11px] text-zinc-600 select-none border-r border-zinc-800/80 tabular-nums shrink-0"
                >
                  {lineIdx + 1}
                </span>
                <span className="pl-3 text-zinc-300 whitespace-pre-wrap break-words flex-1 min-w-0">
                  {parts.map((part, partIdx) =>
                    TOKEN_EXACT_REGEX.test(part) ? (
                      <span
                        key={`${part}-${partIdx}`}
                        className="inline-block rounded bg-amber-500/10 border border-amber-500/25 px-1 text-amber-300 font-medium"
                      >
                        {part}
                      </span>
                    ) : (
                      <span key={partIdx}>{part}</span>
                    )
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 45%: Live Local Token Vault Table */}
      <div className="h-[45%] min-h-[160px] flex flex-col border-t border-zinc-800 bg-[#111113]">
        <div className="h-8 px-3.5 border-b border-zinc-800/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <KeyRound className="w-3 h-3 text-zinc-400 shrink-0" aria-hidden="true" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 truncate">
              Local Token Vault
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            {entities.length} {entities.length === 1 ? "entry" : "entries"} · hover to reveal
          </span>
        </div>

        <div className="flex-1 overflow-auto bg-[#0c0c0e]">
          {entities.length > 0 ? (
            <table className="w-full text-left border-collapse font-mono text-[11px]">
              <thead className="sticky top-0 bg-[#111113] border-b border-zinc-800/80 text-[10px] uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="py-1.5 px-3 font-medium">Token</th>
                  <th className="py-1.5 px-2 font-medium">Type</th>
                  <th className="py-1.5 px-3 font-medium">Local Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {entities.map((entity) => (
                  <tr
                    key={entity.token}
                    className="group hover:bg-zinc-900/50 transition-colors"
                  >
                    <td className="py-1.5 px-3 whitespace-nowrap">
                      <span className="inline-block rounded bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 text-amber-300">
                        {entity.token}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 whitespace-nowrap text-rose-400">
                      {entity.type}
                      {entity.count > 1 && (
                        <span className="ml-1 text-zinc-500">x{entity.count}</span>
                      )}
                    </td>
                    <td className="py-1.5 px-3 text-zinc-300 max-w-[180px] truncate">
                      <span
                        title="Hover to reveal local value"
                        className="inline-block blur-[3px] group-hover:blur-none transition-all duration-150 select-none group-hover:select-text"
                      >
                        {entity.original}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="h-full flex items-center justify-center px-4 text-center">
              <p className="text-[11px] font-mono text-zinc-600">
                Vault empty — detected secrets will map locally here.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
