# 2.5-Minute Demo Video Script (SourceHacks V1)

**Setup Before Recording:**
- Open your live Vercel URL in a clean browser window (hide bookmarks bar).
- Have **Chrome DevTools** ready to open on the **Network** tab (filtered by `Fetch/XHR`).
- Keep your mic clear and speak at a steady, confident pace.

---

### [0:00 – 0:25] The Hook (Problem + Solution)
*(Screen: Show the clean 3-panel Zero-Leak AI Proxy interface.)*
> "Every day, developers paste live AWS keys into AI debuggers, and teams paste emails, SSNs, and credit cards into cloud LLMs. Once you hit send, that private data leaves your device in plaintext.
> This is **Zero-Leak AI Proxy**—a client-side PII redaction firewall that masks sensitive data *inside your browser* before it ever hits the network, and automatically restores it locally when Gemini replies."

---

### [0:25 – 1:15] Live Demo #1 + DevTools Network Proof (The "Wow" Moment)
*(Action: Click the **`🔑 Debug Leaked API Keys`** preset button.)*
> "Let's test it with a real scenario: a developer pasting a broken Python script containing a live AWS key, a Stripe secret, and an email address.
> Notice in Panel 1, our local engine instantly detects and highlights all four entities. In Panel 2, you can see the exact sanitized JSON payload—every secret is replaced with a deterministic token like `[KEY_1]` and `[EMAIL_1]`."

*(Action: Open **Chrome DevTools → Network tab**, click **Sanitize & Send to Gemini**, then click the `proxy` request → **Payload** tab.)*
> "Now I'll open Chrome DevTools and send the request. Looking directly at the live network payload sent to our server—zero raw keys, zero emails, zero names ever left the browser."

*(Action: Close DevTools and point to Panel 3.)*
> "When Gemini returns the fixed Python script, Panel 3 automatically re-hydrates the real values locally in browser memory. And if I flip this toggle to **Raw AI Tokens**, you can see what Gemini actually returned—it never saw the real secrets."

---

### [1:15 – 1:50] Live Demo #2 (Luhn Check + NER + Audit Export)
*(Action: Click **`💳 Bank & Card Dispute`** preset and send.)*
> "It doesn't just catch API keys. Here's a bank dispute note with a Visa card number, an Indian PAN ID, a phone number, and a customer name. Our engine validates credit cards using the Luhn algorithm to avoid false positives, uses client-side NLP (`compromise`) for names, and re-hydrates the 3-bullet summary cleanly.
> At the top, you can also click **Export Audit JSON** to download a local compliance report of every entity blocked."

---

### [1:50 – 2:25] Architecture & Closing
*(Screen: Briefly show the Mermaid architecture diagram from your GitHub README or Devpost page.)*
> "Under the hood, it's built with Next.js, TypeScript, Tailwind, `compromise`, and the `@google/genai` SDK. There is no database and no login wall—the token map lives strictly in ephemeral browser memory.
> Thanks for watching—you can test the live Vercel link right now in one click with our sample presets."
