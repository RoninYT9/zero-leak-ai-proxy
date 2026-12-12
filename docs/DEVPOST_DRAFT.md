# Devpost Submission Draft — Zero-Leak AI Proxy

## Tagline (Under 60 chars)
Client-side PII redaction firewall for zero-leak AI prompts.

## Inspiration
Every day, developers paste live AWS/Stripe keys into AI debuggers, and teams paste customer emails, SSNs, and financial details into cloud LLMs. Once that prompt leaves the browser, sensitive data is exposed in plaintext. We wanted to prove that you don't need to sacrifice AI productivity for privacy—you can strip sensitive data *before* it ever touches the network and restore it locally when the answer comes back.

## What It Does
**Zero-Leak AI Proxy** is a "Glass Box" privacy firewall that runs 100% in the browser:
- **Local PII Detection & Tokenization:** Scans prompts in real time using deterministic regex, Luhn credit card validation, and in-browser NER (`compromise`) to swap sensitive entities into reversible placeholders (`[KEY_1]`, `[EMAIL_1]`, `[CARD_1]`, `[PERSON_1]`).
- **Verifiable Wire Payload:** Shows the exact sanitized JSON sent to `/api/proxy`—judges can open Chrome DevTools to verify that **0 bytes of raw PII** ever leave the browser.
- **Automatic Local Re-hydration:** When Gemini responds using the placeholders, the browser automatically restores the real values locally, with a toggle to inspect the raw tokenized AI output.
- **1-Click Audit Log Export:** Generates a local JSON privacy audit report of every entity blocked.

## How We Built It
```mermaid
flowchart LR
    A[Raw User Prompt] --> B[Client-Side Redactor<br/>Regex + Luhn + compromise.js]
    B -->|Ephemeral Map<br/>Stays in Browser| E[Local Re-hydrator]
    B -->|Sanitized Payload Only<br/>POST /api/proxy| C[Next.js API Route]
    C --> D[Gemini API<br/>Strict Token-Preservation Prompt]
    D -->|Tokenized Response| E
    E --> F[Final Re-hydrated Output]
```

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons.
- **Local Privacy Engine:** Custom TypeScript redaction pipeline (`src/lib/redactor.ts`) combining ordered regex rules, Luhn checksum verification for credit cards, and `compromise` for client-side person-name recognition.
- **AI Layer:** `@google/genai` SDK behind a thin server route that strictly accepts only sanitized text.

## Challenges We Ran Into
*(Fill in 2–3 real sentences on Dec 12—e.g., preventing overlapping regex matches, tuning `compromise` false positives, or ensuring Gemini preserves exact bracketed tokens.)*

## Accomplishments That We're Proud Of
- Built a sub-50ms client-side redaction and re-hydration engine with zero database and zero login friction.
- Designed a transparent 3-panel "Glass Box" interface where security is provable in Chrome DevTools rather than hidden behind a marketing claim.

## What's Next for Zero-Leak AI Proxy
- Packaging the redaction engine into a lightweight Chrome Extension that works directly inside ChatGPT, Claude, and Gemini web apps.
- Adding custom enterprise regex rules (internal project codenames, custom ID formats) and PDF/CSV local sanitization.
