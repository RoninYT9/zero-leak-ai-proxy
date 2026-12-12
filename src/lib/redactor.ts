import nlp from 'compromise';

export type EntityType =
  | 'KEY'
  | 'EMAIL'
  | 'CARD'
  | 'SSN'
  | 'PAN'
  | 'PHONE'
  | 'PERSON';

export interface RedactedEntity {
  token: string;
  type: EntityType;
  original: string;
  count: number;
}

export interface RedactionResult {
  sanitizedText: string;
  tokenToValue: Record<string, string>;
  entities: RedactedEntity[];
}

const API_KEY_PATTERNS: RegExp[] = [
  /AKIA[0-9A-Z]{16}/g,
  /(?:sk|pk)_(?:live|test)_[0-9a-zA-Z]{16,}/g,
  /gh[pousr]_[0-9a-zA-Z]{20,}/g,
  /AIza[0-9A-Za-z\-_]{35}/g,
  /(?:api[_-]?key|secret|token)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{16,}['"]?/gi,
];

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const CARD_CANDIDATE_PATTERN = /\b\d(?:[ -]?\d){12,18}\b/g;
const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/g;
const PAN_PATTERN = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;
const PHONE_PATTERN =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g;
const TOKEN_PATTERN =
  /\[(?:KEY|EMAIL|CARD|SSN|PAN|PHONE|PERSON)_\d+\]/g;

/**
 * Validates a numeric string using the Luhn algorithm.
 */
export function isValidLuhn(rawNumber: string): boolean {
  const digits = rawNumber.replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits.charCodeAt(i) - 48;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Redacts sensitive PII and secrets from the input text in strict priority order
 * and returns the sanitized text alongside an ephemeral token map.
 */
export function redact(text: string): RedactionResult {
  const valueToToken = new Map<string, string>();
  const tokenToValue: Record<string, string> = {};
  const entityMap = new Map<string, RedactedEntity>();
  const counters: Record<EntityType, number> = {
    KEY: 0,
    EMAIL: 0,
    CARD: 0,
    SSN: 0,
    PAN: 0,
    PHONE: 0,
    PERSON: 0,
  };

  const getOrCreateToken = (type: EntityType, original: string): string => {
    const existingToken = valueToToken.get(original);
    if (existingToken) {
      const entity = entityMap.get(existingToken);
      if (entity) {
        entity.count += 1;
      }
      return existingToken;
    }

    counters[type] += 1;
    const token = `[${type}_${counters[type]}]`;
    valueToToken.set(original, token);
    tokenToValue[token] = original;
    entityMap.set(token, {
      token,
      type,
      original,
      count: 1,
    });
    return token;
  };

  let sanitizedText = text;

  // 1. API Keys & Secrets
  for (const pattern of API_KEY_PATTERNS) {
    sanitizedText = sanitizedText.replace(pattern, (match) =>
      getOrCreateToken('KEY', match),
    );
  }

  // 2. Email Addresses
  sanitizedText = sanitizedText.replace(EMAIL_PATTERN, (match) =>
    getOrCreateToken('EMAIL', match),
  );

  // 3. Credit Card Numbers (Luhn-verified)
  sanitizedText = sanitizedText.replace(CARD_CANDIDATE_PATTERN, (match) =>
    isValidLuhn(match) ? getOrCreateToken('CARD', match) : match,
  );

  // 4. Government IDs (US SSN & Indian PAN)
  sanitizedText = sanitizedText.replace(SSN_PATTERN, (match) =>
    getOrCreateToken('SSN', match),
  );
  sanitizedText = sanitizedText.replace(PAN_PATTERN, (match) =>
    getOrCreateToken('PAN', match),
  );

  // 5. Phone Numbers
  sanitizedText = sanitizedText.replace(PHONE_PATTERN, (match) =>
    getOrCreateToken('PHONE', match),
  );

  // 6. Person Names (via compromise)
  const rawPeople = nlp(sanitizedText).people().out('array') as string[];
  const uniquePeople = Array.from(
    new Set(
      rawPeople
        .map((name) => name.trim().replace(/^[.,;:!?()"']+|[.,;:!?()"']+$/g, ''))
        .filter(
          (name) =>
            name.length >= 3 && !name.includes('[') && !name.includes(']'),
        ),
    ),
  ).sort((a, b) => b.length - a.length);

  for (const person of uniquePeople) {
    const personRegex = new RegExp(`\\b${escapeRegExp(person)}\\b`, 'g');
    sanitizedText = sanitizedText.replace(personRegex, (match) =>
      getOrCreateToken('PERSON', match),
    );
  }

  return {
    sanitizedText,
    tokenToValue,
    entities: Array.from(entityMap.values()),
  };
}

/**
 * Restores original values for any recognized redaction tokens in the text.
 */
export function rehydrate(
  text: string,
  tokenToValue: Record<string, string>,
): string {
  return text.replace(TOKEN_PATTERN, (match) =>
    Object.prototype.hasOwnProperty.call(tokenToValue, match)
      ? tokenToValue[match]
      : match,
  );
}
