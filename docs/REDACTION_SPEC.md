# Redaction & Re-hydration Specification

## 1. Architectural Flow
```text
Raw Prompt (Browser)
   │
   ▼ [redact() in src/lib/redactor.ts]
Sanitized Prompt + Ephemeral Token Map (Browser Memory Only)
   │
   ▼ [POST /api/proxy with { sanitizedPrompt }]
Gemini API (Server Route — sees ONLY tokens)
   │
   ▼ [Returns { sanitizedResponse }]
Re-hydrated Response (Browser) via [rehydrate() in src/lib/redactor.ts]
```

## 2. Detection Order & Rules (Priority Matters)
Run detectors in this exact order so longer/more specific patterns (like API keys or emails) are masked before generic patterns (like phone numbers or names):

1. **API Keys & Secrets (`[KEY_n]`)**
   - AWS Access Key IDs: `AKIA[0-9A-Z]{16}`
   - Stripe Keys: `(sk|pk)_(live|test)_[0-9a-zA-Z]{16,}`
   - GitHub Tokens: `gh[pousr]_[0-9a-zA-Z]{20,}`
   - Google API Keys: `AIza[0-9A-Za-z\-_]{35}`
   - Generic Bearer/Secret assignments: `(api[_-]?key|secret|token)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{16,}['"]?`
2. **Email Addresses (`[EMAIL_n]`)**
   - Standard RFC-like email regex: `[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}`
3. **Credit Card Numbers (`[CARD_n]`)**
   - Match 13–19 digits (with optional spaces or hyphens).
   - **Mandatory Luhn Algorithm Check:** Only redact if the digits pass Luhn validation (prevents false positives on random IDs or order numbers).
4. **Government IDs (`[SSN_n]` / `[PAN_n]`)**
   - US SSN: `\b\d{3}-\d{2}-\d{4}\b` -> `[SSN_n]`
   - Indian PAN: `\b[A-Z]{5}[0-9]{4}[A-Z]\b` -> `[PAN_n]`
5. **Phone Numbers (`[PHONE_n]`)**
   - International & US/India formats: `(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b`
6. **Person Names (`[PERSON_n]`) — via `compromise`**
   - Run `nlp(text).people().out('array')` on remaining unmasked text.
   - Filter out false positives (strings shorter than 3 chars, or strings already containing `[` or `]`).
   - Sort matches by length descending before replacing so full names (`"Priya Sharma"`) are replaced before single words (`"Priya"`).

## 3. Tokenization & Re-hydration Rules
- **Deterministic Deduplication:** If `alice@company.com` appears 3 times in the same prompt, it MUST map to `[EMAIL_1]` all 3 times.
- **Data Structures:**
  - `valueToToken: Map<string, string>` (for deduplication during redaction)
  - `tokenToValue: Record<string, string>` (for re-hydration and local audit display)
  - `entities: Array<{ token: string; type: EntityType; original: string; count: number }>`
- **Re-hydration (`rehydrate(text, tokenToValue)`):**
  - Replace every exact token match (`[TYPE_N]`) with its original value from `tokenToValue`.
  - Use a safe global regex or split/join so special characters (like `$` in salaries or keys) are not misinterpreted by `String.prototype.replace`.

## 4. Strict Gemini System Instruction (`src/app/api/proxy/route.ts`)
Use this exact system instruction in `@google/genai`:

> You are a helpful, precise AI assistant operating behind a privacy-preserving redaction firewall.
> The user's prompt contains privacy placeholders formatted strictly in square brackets, such as `[EMAIL_1]`, `[PERSON_1]`, `[KEY_1]`, `[CARD_1]`, `[SSN_1]`, `[PAN_1]`, or `[PHONE_1]`.
> CRITICAL RULES:
> 1. Treat each placeholder as a real, valid value and answer the user's request naturally.
> 2. NEVER alter, translate, reformat, split, or remove any bracketed placeholder. Preserve the exact casing and underscores (e.g., keep `[EMAIL_1]` exactly as `[EMAIL_1]`).
> 3. Do not lecture the user about privacy or placeholders; simply fulfill the request accurately.
