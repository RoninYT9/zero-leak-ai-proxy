# Sample Presets ("Try Sample" One-Click Demos)

Wire these 3 realistic presets to the top bar buttons in `src/lib/presets.ts`.
All values below are 100% synthetic/fake test data (credit card passes Luhn check).

---

## Preset 1: Debug Code with Leaked AWS & Stripe Keys
- **Button Label:** `🔑 Debug Leaked API Keys`
- **Prompt Text:**
```text
Hey, can you debug why my Python deployment script is throwing an auth error?
Here is my config snippet:
AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE"
STRIPE_SECRET = "sk_live_51Nx92kL0pQ8vR7mT2wX4yZ6aB8cD0eF1"
Owner: Rohan Mehta (rohan.mehta@acmecorp.io)
Please rewrite this to load credentials safely from environment variables and email a quick summary to rohan.mehta@acmecorp.io.
```
- **Expected Redactions:**
  - `AKIAIOSFODNN7EXAMPLE` -> `[KEY_1]`
  - `sk_live_51Nx92kL0pQ8vR7mT2wX4yZ6aB8cD0eF1` -> `[KEY_2]`
  - `rohan.mehta@acmecorp.io` -> `[EMAIL_1]` (deduplicated across both occurrences)
  - `Rohan Mehta` -> `[PERSON_1]`

---

## Preset 2: Draft HR Email with SSN & Phone
- **Button Label:** `💼 HR Offer & SSN Email`
- **Prompt Text:**
```text
Draft a polite onboarding confirmation email for Priya Sharma.
Her personal email is priya.sharma99@gmail.com and her phone number is +1-415-555-0198.
Confirm that we received her background check with SSN 123-45-6789 and that her manager David Chen will reach out on Monday.
```
- **Expected Redactions:**
  - `priya.sharma99@gmail.com` -> `[EMAIL_1]`
  - `123-45-6789` -> `[SSN_1]`
  - `+1-415-555-0198` -> `[PHONE_1]`
  - `Priya Sharma` -> `[PERSON_1]`
  - `David Chen` -> `[PERSON_2]`

---

## Preset 3: Bank & Credit Card Dispute Summary
- **Button Label:** `💳 Bank & Card Dispute`
- **Prompt Text:**
```text
Summarize this dispute note into 3 bullet points for a bank representative:
Customer Arjun Verma (PAN: ABCDE1234F, phone 987-654-3210) reported an unauthorized charge of $420 on Visa card 4532-0151-1283-0366. Please send the case number to arjun.verma@outlook.com.
```
- **Expected Redactions:**
  - `arjun.verma@outlook.com` -> `[EMAIL_1]`
  - `4532-0151-1283-0366` -> `[CARD_1]` (valid Luhn test Visa number)
  - `ABCDE1234F` -> `[PAN_1]`
  - `987-654-3210` -> `[PHONE_1]`
  - `Arjun Verma` -> `[PERSON_1]`
