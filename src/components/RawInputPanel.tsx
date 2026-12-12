"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2, Shield, Sparkles } from "lucide-react";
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

  return (
    <section
      aria-label="Raw Input"
      className="flex flex-col rounded-xl bg-slate-900/70 backdrop-blur-md border border-slate-800/90 ring-1 ring-white/10 shadow-2xl shadow-black/40 overflow-hidden"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono text-slate-500 tabular-nums">01</span>
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight truncate">
            Raw Input
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 shrink-0">
          <Shield className="w-3 h-3" aria-hidden="true" />
          Stays Local
        </span>
      </div>

      {/* Form & Textarea */}
      <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 p-4 gap-3.5">
        <div
          className={`flex-1 flex flex-col rounded-lg bg-slate-950/70 border transition-colors ${
            isFocused
              ? "border-slate-600 ring-1 ring-white/15"
              : "border-slate-800/90 hover:border-slate-700/90"
          }`}
        >
          <label htmlFor="raw-prompt-input" className="sr-only">
            Raw prompt with sensitive data
          </label>
          <textarea
            id="raw-prompt-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Paste code with API keys, customer emails, SSNs, or card numbers here. Redaction happens locally before any network request..."
            rows={10}
            className="w-full flex-1 min-h-[220px] resize-none bg-transparent p-3.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none font-sans"
          />
        </div>

        {/* Live Entity Detection Chips */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-medium uppercase tracking-wider text-slate-500">
              Detected Local PII
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              {entities.length} {entities.length === 1 ? "unique" : "unique"}
            </span>
          </div>

          {entities.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
              {entities.map((entity) => (
                <span
                  key={entity.token}
                  title={`${entity.type} (${entity.count}x)`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-xs font-mono text-rose-400"
                >
                  <span>{entity.token.replace(/^\[|\]$/g, "")}</span>
                  {entity.count > 1 && (
                    <span className="text-[10px] text-rose-300/80 tabular-nums">
                      ×{entity.count}
                    </span>
                  )}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 py-1">
              <Sparkles className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
              <span>No sensitive entities detected yet.</span>
            </div>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-950 shadow-sm transition-all hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Sanitizing &amp; Querying Gemini…</span>
            </>
          ) : (
            <>
              <span>Sanitize &amp; Send to Gemini</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </section>
  );
}
