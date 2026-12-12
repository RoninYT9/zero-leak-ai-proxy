"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowRight, Loader2, Lock, ShieldAlert } from "lucide-react";
import type { RedactedEntity } from "@/lib/redactor";

interface RawInputPanelProps {
  value: string;
  onChange: (value: string) => void;
  entities: RedactedEntity[];
  isLoading: boolean;
  onSubmit: () => void;
}

export default function RawInputPanel({
  value,
  onChange,
  entities,
  isLoading,
  onSubmit,
}: RawInputPanelProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim() || isLoading) return;
    onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (value.trim() && !isLoading) {
        onSubmit();
      }
    }
  };

  return (
    <section
      aria-label="Raw Input"
      className="flex flex-col h-full min-h-0 bg-white/[0.06] backdrop-blur-2xl backdrop-saturate-150 rounded-3xl border border-white/[0.18] shadow-[0_24px_60px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.4),inset_0_-1px_1px_rgba(255,255,255,0.12),inset_1px_0_1px_rgba(255,255,255,0.15)] overflow-hidden"
    >
      {/* Flush Panel Header */}
      <div className="h-11 flex items-center justify-between gap-2 px-5 border-b border-white/[0.1] bg-transparent shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Lock className="w-3.5 h-3.5 text-zinc-300 shrink-0" aria-hidden="true" />
          <h2 className="text-[11px] font-medium uppercase tracking-wider text-zinc-300 truncate">
            01 / Raw Input
          </h2>
        </div>
        <span className="inline-flex items-center rounded-full border border-white/[0.14] bg-black/25 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-zinc-300 shrink-0">
          Local Only
        </span>
      </div>

      {/* Form & Recessed Input Well */}
      <form
        onSubmit={handleFormSubmit}
        className="flex flex-col flex-1 min-h-0 p-4 gap-3.5"
      >
        <div
          className={`flex-1 min-h-0 flex flex-col rounded-2xl bg-black/25 border transition-colors ${
            isFocused
              ? "border-white/30"
              : "border-white/[0.08] hover:border-white/15"
          }`}
        >
          <label htmlFor="raw-prompt-input" className="sr-only">
            Raw prompt with sensitive data
          </label>
          <textarea
            id="raw-prompt-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Paste text containing API keys, emails, SSNs, PANs, or card numbers. Redaction runs locally before any network request."
            rows={10}
            className="w-full flex-1 min-h-[200px] resize-none bg-transparent p-3 text-[13px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none font-sans"
          />
        </div>

        {/* Detected PII Strip */}
        <div className="flex flex-col gap-2 shrink-0">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="uppercase tracking-wider text-zinc-500">
              Detected PII
            </span>
            <span className="tabular-nums text-zinc-500">
              {entities.length} unique
            </span>
          </div>

          {entities.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1">
              {entities.map((entity) => (
                <span
                  key={entity.token}
                  title={`${entity.type} (${entity.count}x)`}
                  className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 text-[11px] font-mono text-rose-400"
                >
                  <span>{entity.token.replace(/^\[|\]$/g, "")}</span>
                  {entity.count > 1 && (
                    <span className="text-[10px] text-rose-400/75 tabular-nums">
                      x{entity.count}
                    </span>
                  )}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-zinc-600 py-0.5">
              <ShieldAlert className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
              <span>No sensitive entities detected.</span>
            </div>
          )}
        </div>

        {/* Full-Width Frosted-White Pill Primary CTA */}
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="w-full h-10 shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-white/90 px-5 text-xs font-semibold text-zinc-950 shadow-[0_0_25px_rgba(255,255,255,0.25)] transition-all hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>Sanitizing &amp; Querying...</span>
            </>
          ) : (
            <>
              <span>Sanitize &amp; Send to Gemini</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              <kbd className="ml-1 hidden sm:inline-flex items-center rounded border border-zinc-950/15 bg-zinc-950/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-700">
                Ctrl+Enter
              </kbd>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
