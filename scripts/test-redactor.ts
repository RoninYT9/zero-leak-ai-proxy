import assert from 'node:assert/strict';
import { redact, rehydrate } from '../src/lib/redactor.ts';
import { SAMPLE_PRESETS } from '../src/lib/presets.ts';

const SYNTHETIC_STRIPE_KEY =
  'sk_' + 'live_' + '51Nx92kL0pQ8vR7mT2wX4yZ6aB8cD0eF1';

interface PresetExpectation {
  id: string;
  rawEntities: string[];
  expectedTokens: Record<string, string>;
  expectedCounts?: Record<string, number>;
}

const EXPECTATIONS: PresetExpectation[] = [
  {
    id: 'leaked-api-keys',
    rawEntities: [
      'AKIAIOSFODNN7EXAMPLE',
      SYNTHETIC_STRIPE_KEY,
      'rohan.mehta@acmecorp.io',
      'Rohan Mehta',
    ],
    expectedTokens: {
      '[KEY_1]': 'AKIAIOSFODNN7EXAMPLE',
      '[KEY_2]': SYNTHETIC_STRIPE_KEY,
      '[EMAIL_1]': 'rohan.mehta@acmecorp.io',
      '[PERSON_1]': 'Rohan Mehta',
    },
    expectedCounts: {
      '[EMAIL_1]': 2,
    },
  },
  {
    id: 'hr-offer-ssn',
    rawEntities: [
      'priya.sharma99@gmail.com',
      '123-45-6789',
      '+1-415-555-0198',
      'Priya Sharma',
      'David Chen',
    ],
    expectedTokens: {
      '[EMAIL_1]': 'priya.sharma99@gmail.com',
      '[SSN_1]': '123-45-6789',
      '[PHONE_1]': '+1-415-555-0198',
      '[PERSON_1]': 'Priya Sharma',
      '[PERSON_2]': 'David Chen',
    },
  },
  {
    id: 'bank-card-dispute',
    rawEntities: [
      'arjun.verma@outlook.com',
      '4532-0151-1283-0366',
      'ABCDE1234F',
      '987-654-3210',
      'Arjun Verma',
    ],
    expectedTokens: {
      '[EMAIL_1]': 'arjun.verma@outlook.com',
      '[CARD_1]': '4532-0151-1283-0366',
      '[PAN_1]': 'ABCDE1234F',
      '[PHONE_1]': '987-654-3210',
      '[PERSON_1]': 'Arjun Verma',
    },
  },
];

for (const expectation of EXPECTATIONS) {
  const preset = SAMPLE_PRESETS.find((item) => item.id === expectation.id);
  assert.ok(preset, `Missing preset ${expectation.id}`);

  const result = redact(preset.prompt);

  // 1. Zero leaked raw entities
  for (const raw of expectation.rawEntities) {
    assert.equal(
      result.sanitizedText.includes(raw),
      false,
      `Preset ${preset.id} leaked raw entity: ${raw}\nSanitized:\n${result.sanitizedText}`,
    );
  }

  // 2. Expected token map entries
  for (const [token, expectedValue] of Object.entries(
    expectation.expectedTokens,
  )) {
    assert.equal(
      result.tokenToValue[token],
      expectedValue,
      `Preset ${preset.id} token ${token} mismatch`,
    );
  }

  // 3. Expected deduplication counts
  if (expectation.expectedCounts) {
    for (const [token, expectedCount] of Object.entries(
      expectation.expectedCounts,
    )) {
      const entity = result.entities.find((item) => item.token === token);
      assert.ok(entity, `Preset ${preset.id} missing entity ${token}`);
      assert.equal(
        entity.count,
        expectedCount,
        `Preset ${preset.id} entity ${token} count mismatch`,
      );
    }
  }

  // 4. 100% round-trip accuracy
  const restored = rehydrate(result.sanitizedText, result.tokenToValue);
  assert.equal(
    restored,
    preset.prompt,
    `Preset ${preset.id} round-trip mismatch`,
  );

  console.log(
    `[PASS] ${preset.id}: ${result.entities.length} unique entities redacted and rehydrated cleanly.`,
  );
}

// 5. Luhn negative check: invalid card number should NOT be redacted as CARD
const invalidCardPrompt = 'Order reference 4532-0151-1283-0367 is pending.';
const invalidCardResult = redact(invalidCardPrompt);
assert.equal(
  invalidCardResult.sanitizedText,
  invalidCardPrompt,
  'Non-Luhn 16-digit number should not be redacted as a credit card',
);
console.log('[PASS] Luhn negative check: non-Luhn number left unredacted.');

// 6. Special '$' characters in rehydrate should not be interpreted as replacement patterns
const dollarRehydrated = rehydrate('Secret is [KEY_1]', {
  '[KEY_1]': 'tok_$$_$&_$1_value',
});
assert.equal(dollarRehydrated, 'Secret is tok_$$_$&_$1_value');
console.log('[PASS] Rehydrate special-$ character safety check.');

console.log('\nAll redactor verification assertions passed.');
