# UI Design Specification — 3-Panel "Glass Box"

## 1. Visual Identity & Aesthetic
- **Theme:** Dark-mode security/developer console (inspired by Linear, Vercel, and Stripe Docs).
- **Color Palette (Tailwind):**
  - Background: `bg-slate-950` (`#020617`)
  - Panel Surface: `bg-slate-900/80` with `border border-slate-800`
  - Primary Accent (Protected / Safe): `emerald-400` / `emerald-500`
  - Alert Accent (Detected PII): `rose-400` / `rose-500` with `bg-rose-500/15 border-rose-500/30`
  - Token Accent (Sanitized Placeholder): `amber-300` with `bg-amber-500/15 border-amber-500/30`
  - Text: `text-slate-100` (primary), `text-slate-400` (secondary)
- **Typography:**
  - UI / Headings: `Inter` (sans-serif)
  - Code / JSON / Tokens: `JetBrains Mono` (monospace)

## 2. Layout Structure
### Top Header Bar
- **Left:** App logo/shield icon + **Zero-Leak AI Proxy** + subtle subtitle (`Client-Side PII Firewall`).
- **Center/Right:** Live Privacy Metrics Bar:
  - Pill 1: `Shield Active` (pulsing emerald dot)
  - Pill 2: `X Entities Masked`
  - Pill 3: `0 Bytes Raw PII Sent`
  - Action Button: `Export Audit JSON`

### Sample Presets Bar (Directly Under Header)
- Label: `Try a Sample:`
- 3 compact pill buttons:
  1. `🔑 Debug Leaked AWS/Stripe Key`
  2. `💼 Draft HR Salary & SSN Email`
  3. `💳 Analyze Bank & Card Note`

### Main 3-Column "Glass Box" Grid (`grid-cols-1 lg:grid-cols-3 gap-4`)

1. **Panel 1 — Raw Input (Local Browser Only)**
   - Header: `1. Raw Input` + badge `Stays Local`
   - Clean `<textarea>` for typing or pasting prompts.
   - Below textarea: **Live Entity Detection Chips** showing each detected item (e.g., `KEY_1` · `EMAIL_1` · `PERSON_1`) with rose-colored pills.
   - Primary CTA Button: `Sanitize & Send to Gemini →` (shows spinner while loading).

2. **Panel 2 — Wire Payload (Network Proof)**
   - Header: `2. Sanitized Wire Payload` + badge `Sent to API`
   - Monospace JSON code block showing the exact `POST /api/proxy` body:
     ```json
     {
       "sanitizedPrompt": "Fix this Python script using [KEY_1]..."
     }
     ```
   - Highlight every `[TOKEN_N]` inside the JSON in `amber-300` so judges immediately see the redaction.
   - Footer callout: `🔍 Tip: Open Chrome DevTools → Network → proxy to verify 0 raw PII.`

3. **Panel 3 — Re-hydrated AI Output (Local Restore)**
   - Header: `3. AI Response` + toggle switch (`Re-hydrated` | `Raw AI Tokens`).
   - Displays the formatted AI response.
   - When in `Re-hydrated` mode, restored values are subtly underlined in emerald green so the user can see what was locally restored.
   - When toggled to `Raw AI Tokens`, shows the exact un-hydrated text returned by Gemini (proving Gemini never saw the real data).

## 3. UX Polish Checklist
- Responsive stacking on smaller screens (`lg:grid-cols-3`, `grid-cols-1` on mobile).
- Empty state with clear 3-step visual hint before the first run.
- Graceful error banner if `GEMINI_API_KEY` is missing or rate-limited.
- Copy-to-clipboard button on Panel 2 and Panel 3.
