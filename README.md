<div align="center">

# Zero-Leak AI Proxy

**A Client-Side PII Firewall that lets you use Gemini without ever sending raw secrets, SSNs, or API keys over the wire**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-API-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Zero-PII Verified](https://img.shields.io/badge/Zero--PII-0B_Leaked-10B981?style=flat-square)](./scripts/test-redactor.ts)

**[Live Demo → https://zero-leak-ai-proxy.vercel.app](https://zero-leak-ai-proxy.vercel.app)**

</div>

![Zero-Leak AI Proxy — Re-hydrated Glass Box](./docs/screenshots/1.png)

---

## The Problem & Zero-Trust Guarantee

Server-side PII redaction still leaks sensitive data: raw API keys, customer emails, SSNs, and card numbers still leave the user's browser, traverse TLS termination/CDNs, and hit your backend logs or memory before a scrubber ever runs.

**Zero-Leak AI Proxy** enforces a strict **zero-trust browser boundary**:

- **100% In-Browser Redaction**: Detection and tokenization execute locally in [`src/lib/redactor.ts`](./src/lib/redactor.ts) on every keystroke before any network request is made.
- **Ephemeral Local Token Vault**: Raw values stay strictly in browser memory (`tokenToValue`) and are never serialized into any HTTP payload or persisted to disk.
- **Strict Single-Field Proxy**: [`POST /api/proxy`](./src/app/api/proxy/route.ts) rejects any JSON body that contains anything other than `{ sanitizedPrompt: string }`.

---

## How It Works

```text
┌────────────────────────────────────────────────────────┐
│  Browser (Client-Side Trust Boundary)                  │
│  Raw Input ──▶ Deterministic Redactor + Local Vault    │
└───────────────────────────┬────────────────────────────┘
                            │
                 [Sanitized Tokens Only]
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  POST /api/proxy  (src/app/api/proxy/route.ts)         │
│  Validates { sanitizedPrompt } ──▶ @google/genai       │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  Google Gemini API                                     │
│  Reasons over [KEY_1], [EMAIL_1], [CARD_1] verbatim    │
└───────────────────────────┬────────────────────────────┘
                            │
                  [Tokenized Response]
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│  Browser (Local Re-hydration)                          │
│  rehydrate() restores original values in-memory        │
└────────────────────────────────────────────────────────┘
```

---

## Proof & Visual Walkthrough

### 1. Verify It Yourself in DevTools

![Zero-Leak AI Proxy — Wire Payload & DevTools Network Proof](./docs/screenshots/2.png)

> **Verify It Yourself in DevTools:** Press `F12` → **Network** → select **`proxy`** → **Payload**. The outgoing JSON contains only `{ "sanitizedPrompt": "..." }` with bracketed placeholders — **0 bytes of raw PII**.

### 2. Local Token Vault, View Toggle & Compliance Audit

![Zero-Leak AI Proxy — Local Token Vault & Raw Tokens Toggle](./docs/screenshots/3.png)

- **Re-hydrated vs. Raw Tokens Toggle** ([`RehydratedPanel.tsx`](./src/components/RehydratedPanel.tsx)): Switch between the locally restored response (emerald-underlined values) and the exact tokenized string returned by Gemini (amber `[TOKEN_n]` badges).
- **Local Token Vault** ([`NetworkProofPanel.tsx`](./src/components/NetworkProofPanel.tsx)): Live `TOKEN | TYPE | LOCAL VALUE` table with hover-to-reveal masking so you can audit what stays in browser memory vs. what crosses the wire.
- **Export Audit JSON** ([`GlassBox.tsx`](./src/components/GlassBox.tsx)): Downloads a timestamped compliance log containing `rawPiiBytesSent: 0`, detected token metadata (`token`, `type`, `count`), `sanitizedPrompt`, and `sanitizedResponse` — without exporting any raw secrets.

---

## Redaction Engine Capabilities

Implemented in [`src/lib/redactor.ts`](./src/lib/redactor.ts), `redact()` runs in a strict 6-stage priority pipeline so composite secrets are never partially mangled by downstream rules:

| Priority | Entity Token | Detection Method | Notes |
| :--- | :--- | :--- | :--- |
| **1** | `[KEY_n]` | Multi-pattern Regex | AWS (`AKIA...`), Stripe (`sk_live_...` / `pk_test_...`), GitHub (`gh[pousr]_...`), Google (`AIza...`), generic `api_key` / `secret` / `token` assignments |
| **2** | `[EMAIL_n]` | RFC-style Email Regex | Masked before person-name NER so `rohan.mehta@...` is never split |
| **3** | `[CARD_n]` | Regex + **Luhn Check** (`isValidLuhn`) | Validates 13–19 digit card candidates with Luhn mod-10 to eliminate false positives on order/tracking IDs |
| **4** | `[SSN_n]` / `[PAN_n]` | Regex | US SSNs (`XXX-XX-XXXX`) and Indian PANs (`AAAAA9999A`) |
| **5** | `[PHONE_n]` | International/US Phone Regex | Handles `+CC`, parentheses, spaces, dots, and dashes |
| **6** | `[PERSON_n]` | Client-side NLP (`compromise`) | Extracts person names on already-tokenized text, sorted longest-first with word-boundary replacement |

### Determinism & Re-hydration Guarantees

- **Deterministic Token Deduplication**: Identical raw values within a prompt always map to the same token (e.g., repeating an email maps both occurrences to `[EMAIL_1]` and increments `count`), preserving semantic coherence for the LLM.
- **`$`-Safe Re-hydration**: `rehydrate()` uses a single-pass callback replacer (`String.prototype.replace(TOKEN_PATTERN, (match) => ...)`) with `Object.prototype.hasOwnProperty.call(...)` so special `$` sequences (`$$`, `$&`, `$1`) in secrets and prototype keys (`__proto__`, `constructor`) can never corrupt or hijack restoration.

---

## Quick Start & Verification

### Prerequisites

- Node.js 22+ (for running the TypeScript verification script with `--experimental-strip-types`)
- A Google Gemini API key

### Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
```

Edit `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.8-flash
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and test with the 3 built-in sample presets (`Debug Leaked API Keys`, `HR Offer & SSN Email`, `Bank & Card Dispute`).

### Run Verification Suite

```bash
# Run the standalone round-trip PII redaction & re-hydration test suite
node --experimental-strip-types scripts/test-redactor.ts

# Typecheck, lint, and production build
npx tsc --noEmit
npm run lint
npm run build
```

---

## Project Structure

```text
src/
├── app/
│   ├── api/proxy/route.ts       # Thin Gemini proxy (accepts ONLY { sanitizedPrompt })
│   ├── globals.css              # Liquid Glass backdrop animations & dark theme tokens
│   ├── layout.tsx               # Root layout & metadata
│   └── page.tsx                 # Entry page rendering <GlassBox />
├── components/
│   ├── GlassBox.tsx             # Client orchestrator, telemetry bar, audit JSON export
│   ├── LiquidButton.tsx         # Specular Liquid Glass button & SVG displacement filter
│   ├── NeonFlowBackground.tsx   # Dynamic Three.js TubesCursor WebGL backdrop
│   ├── NetworkProofPanel.tsx    # Panel 2: Wire JSON inspector & Local Token Vault
│   ├── RawInputPanel.tsx        # Panel 1: Local input, PII chips, Ctrl+Enter submit
│   └── RehydratedPanel.tsx      # Panel 3: Markdown response, Re-hydrated/Raw toggle
└── lib/
    ├── presets.ts               # 3 synthetic demo presets
    └── redactor.ts              # 6-stage redact(), isValidLuhn(), and rehydrate()
scripts/
└── test-redactor.ts             # Standalone zero-leak & round-trip verification suite
```
