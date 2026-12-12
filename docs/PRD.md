# Product Requirements Document (PRD) — Zero-Leak AI Proxy

## 1. Problem Statement
Developers, HR teams, and students routinely paste sensitive data—API keys, customer emails, credit card numbers, SSNs, and salaries—directly into cloud AI chatbots. Once sent, that data leaves the device in plaintext, creating compliance, privacy, and security risks.

## 2. Solution
**Zero-Leak AI Proxy** is a "Glass Box" browser firewall that sits between the user and Gemini:
1. Detects and masks sensitive entities locally in the browser before any network request is made.
2. Displays the exact sanitized JSON payload transmitted over the wire (verifiable in Chrome DevTools).
3. Automatically restores the real values locally when the AI response returns.

## 3. Target Audience & Judges
- **Users:** Developers debugging code with secrets, HR/finance professionals drafting sensitive emails, everyday users summarizing private documents.
- **Hackathon Judges (SourceHacks V1):** Senior engineers and architects evaluating Innovation, Technical Excellence, Impact, Design/UX, and Presentation.

## 4. Core MVP Features (In Scope)
1. **Client-Side Redaction Engine (`src/lib/redactor.ts`):**
   - Catches Emails, Phone Numbers, Credit Cards (with Luhn validation), API Keys/Secrets (`sk-...`, `AKIA...`, `ghp_...`, `AIza...`), SSNs/PANs, and Person Names (`compromise`).
   - Deterministic reversible tokenization (`[EMAIL_1]`, `[KEY_1]`, `[PERSON_1]`).
   - Identical entities map to the same token within a single prompt.
2. **3-Panel "Glass Box" Interface:**
   - **Panel 1 (Raw Input):** Textarea + live highlighted preview of detected PII + 3 one-click "Try Sample" preset buttons.
   - **Panel 2 (Wire Payload Proof):** Live JSON preview of `{ "sanitizedPrompt": "..." }` showing zero raw PII + a badge prompting judges to verify in Chrome DevTools.
   - **Panel 3 (Re-hydrated AI Output):** Final Gemini response with real values restored locally + a toggle switch ("Show Re-hydrated" vs. "Show Raw AI Tokens").
3. **Privacy Score & Entity Counter:**
   - Top status bar showing total entities protected, breakdown by category, and a `0 Bytes Raw PII Sent` indicator.
4. **1-Click Audit Log Export:**
   - Downloads a local `.json` audit report containing timestamp, entity types blocked, token count, and sanitized payload (never exporting raw secrets by default, or with an explicit toggle).

## 5. Strictly Out of Scope (Do Not Build)
- User accounts, login walls, or OAuth.
- Databases (no Supabase, Firebase, MongoDB).
- Heavyweight in-browser ML models (ONNX, Transformers.js, WebGPU).
- Multi-turn chat history persistence across reloads.
- PDF/Word file parsing (keep input fast, clean text/code for 100% reliability).

## 6. Success Criteria for Dec 12
- `npm run build` succeeds with zero TypeScript errors.
- All 3 sample presets redact 100% of targeted PII and re-hydrate cleanly after Gemini responds.
- Opening Chrome DevTools -> Network -> `proxy` confirms zero raw PII in the request payload.
- Deployed live on Vercel and tested in an Incognito browser.
