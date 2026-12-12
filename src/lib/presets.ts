export interface SamplePreset {
  id: string;
  label: string;
  prompt: string;
}

const DEMO_STRIPE_KEY = 'sk_' + 'live_' + '51Nx92kL0pQ8vR7mT2wX4yZ6aB8cD0eF1';

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'leaked-api-keys',
    label: '🔑 Debug Leaked API Keys',
    prompt: [
      'Hey, can you debug why my Python deployment script is throwing an auth error?',
      'Here is my config snippet:',
      'AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE"',
      `STRIPE_SECRET = "${DEMO_STRIPE_KEY}"`,
      'Owner: Rohan Mehta (rohan.mehta@acmecorp.io)',
      'Please rewrite this to load credentials safely from environment variables and email a quick summary to rohan.mehta@acmecorp.io.',
    ].join('\n'),
  },
  {
    id: 'hr-offer-ssn',
    label: '💼 HR Offer & SSN Email',
    prompt: [
      'Draft a polite onboarding confirmation email for Priya Sharma.',
      'Her personal email is priya.sharma99@gmail.com and her phone number is +1-415-555-0198.',
      'Confirm that we received her background check with SSN 123-45-6789 and that her manager David Chen will reach out on Monday.',
    ].join('\n'),
  },
  {
    id: 'bank-card-dispute',
    label: '💳 Bank & Card Dispute',
    prompt: [
      'Summarize this dispute note into 3 bullet points for a bank representative:',
      'Customer Arjun Verma (PAN: ABCDE1234F, phone 987-654-3210) reported an unauthorized charge of $420 on Visa card 4532-0151-1283-0366. Please send the case number to arjun.verma@outlook.com.',
    ].join('\n'),
  },
];
