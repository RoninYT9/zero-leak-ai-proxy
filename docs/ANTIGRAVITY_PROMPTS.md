# Antigravity (Hydrogen) — 5-Milestone Build Playbook

Follow this exact sequence on **Saturday, Dec 12 (after 3:30 AM IST)**.
**Golden Rule:** After every milestone passes verification, commit to Git and run `/compact` before starting the next milestone.

---

## Milestone 1: Scaffold & Rules (~30 mins)
**Prompt to Antigravity:**
> Read `@AGENTS.md`. Plan and initialize a clean Next.js (App Router, TypeScript, Tailwind CSS) project in this directory. Install `compromise`, `@google/genai`, and `lucide-react`. Create the canonical folder skeleton (`src/lib/`, `src/components/`, `src/app/api/proxy/`) and a `.env.example` file with `GEMINI_API_KEY=` and `GEMINI_MODEL=gemini-3.8-flash`. Do not write feature logic yet. Verify with `npm run build`.

**Git Commit:** `git commit -m "chore: scaffold Next.js app and install dependencies"`
**Next:** Run `/compact`.

---

## Milestone 2: Client-Side Redaction Engine (~1.5 hours)
**Prompt to Antigravity:**
> Read `@AGENTS.md`, `@docs/REDACTION_SPEC.md`, and `@docs/SAMPLE_PRESETS.md`.
> First, give me a brief implementation plan.
> Then build `src/lib/redactor.ts` (implementing `redact()` and `rehydrate()` with Regex, Luhn credit card check, `compromise` person detection, and deterministic token deduplication) and `src/lib/presets.ts`.
> Also create a standalone verification script `scripts/test-redactor.ts` that runs all 3 sample presets through `redact()` and `rehydrate()` and asserts 100% round-trip accuracy and zero leaked raw entities. Run the script and fix any failures until all assertions pass.

**Git Commit:** `git commit -m "feat: add client-side PII redaction and re-hydration engine"`
**Next:** Run `/compact`.

---

## Milestone 3: Thin Gemini Proxy Route (~30 mins)
**Prompt to Antigravity:**
> Read `@AGENTS.md` and `@docs/REDACTION_SPEC.md`.
> Build `src/app/api/proxy/route.ts` using `@google/genai`.
> It must ONLY accept `{ sanitizedPrompt: string }`, validate that it is a non-empty string, call Gemini with the exact system instruction from `@docs/REDACTION_SPEC.md`, and return `{ sanitizedResponse: string }`.
> Include clean error handling if `GEMINI_API_KEY` is missing or the API fails. Verify with `npx tsc --noEmit` and `npm run build`.

**Git Commit:** `git commit -m "feat: add sanitized Gemini proxy API route"`
**Next:** Run `/compact`.

---

## Milestone 4: 3-Panel "Glass Box" UI (~2 hours)
**Prompt to Antigravity:**
> Read `@AGENTS.md`, `@docs/UI_DESIGN_SPEC.md`, and `@docs/SAMPLE_PRESETS.md`.
> First, give me a brief component plan.
> Then build the 3-panel Glass Box UI (`GlassBox.tsx`, `RawInputPanel.tsx`, `NetworkProofPanel.tsx`, `RehydratedPanel.tsx`) and wire it up in `src/app/page.tsx` and `src/app/layout.tsx`.
> Include:
> 1. Top Privacy Metrics bar (`Entities Masked`, `0 Bytes Raw PII Sent`, `Export Audit JSON`).
> 2. The 3 one-click Sample Preset buttons.
> 3. Live JSON payload preview in Panel 2 with amber-highlighted tokens.
> 4. Re-hydrated vs. Raw AI Tokens toggle in Panel 3.
> Verify with `npx tsc --noEmit` and `npm run build`.

**Git Commit:** `git commit -m "feat: build 3-panel Glass Box UI and audit log export"`
**Next:** Run `/compact`.

---

## Milestone 5: Visual QA, DevTools Verification & Polish (~1 hour)
1. Run `npm run dev` and open `http://localhost:3000`.
2. Click Preset 1, click **Sanitize & Send to Gemini**, and open **Chrome DevTools → Network → `proxy`** to verify the payload has zero raw PII.
3. Take a screenshot of the full app and paste it (`Ctrl + V`) into Antigravity with this prompt:

**Prompt to Antigravity:**
> Critique this live screenshot against `@docs/UI_DESIGN_SPEC.md`. Fix any spacing, alignment, contrast, overflow, or mobile responsiveness issues. Then run `npm run build` to confirm a clean production build.

**Git Commit:** `git commit -m "polish: refine Glass Box layout, contrast, and responsive spacing"`
**Final Step:** Push to GitHub, deploy on Vercel (add `GEMINI_API_KEY` in Vercel Environment Variables), and test the live URL in an Incognito window.
