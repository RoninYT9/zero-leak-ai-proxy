import dns from 'node:dns';
import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

dns.setDefaultResultOrder('ipv4first');

const SYSTEM_INSTRUCTION = `You are a helpful, precise AI assistant operating behind a privacy-preserving redaction firewall.
The user's prompt contains privacy placeholders formatted strictly in square brackets, such as [EMAIL_1], [PERSON_1], [KEY_1], [CARD_1], [SSN_1], [PAN_1], or [PHONE_1].
CRITICAL RULES:
1. Treat each placeholder as a real, valid value and answer the user's request naturally.
2. NEVER alter, translate, reformat, split, or remove any bracketed placeholder. Preserve the exact casing and underscores (e.g., keep [EMAIL_1] exactly as [EMAIL_1]).
3. Do not lecture the user about privacy or placeholders; simply fulfill the request accurately.`;

const DEFAULT_MODEL = 'gemini-3.8-flash';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 },
    );
  }

  if (!isPlainObject(body)) {
    return NextResponse.json(
      { error: 'Request body must be a JSON object with { sanitizedPrompt }.' },
      { status: 400 },
    );
  }

  const keys = Object.keys(body);
  if (keys.length !== 1 || !('sanitizedPrompt' in body)) {
    return NextResponse.json(
      { error: 'Request body must ONLY contain { sanitizedPrompt }.' },
      { status: 400 },
    );
  }

  const { sanitizedPrompt } = body;
  if (typeof sanitizedPrompt !== 'string' || sanitizedPrompt.trim().length === 0) {
    return NextResponse.json(
      { error: 'sanitizedPrompt must be a non-empty string.' },
      { status: 400 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Server configuration error: GEMINI_API_KEY is missing.' },
      { status: 500 },
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model,
      system_instruction: SYSTEM_INSTRUCTION,
      input: sanitizedPrompt,
    });

    const sanitizedResponse = interaction.output_text?.trim();
    if (!sanitizedResponse) {
      return NextResponse.json(
        { error: 'Gemini returned an empty response.' },
        { status: 502 },
      );
    }

    return NextResponse.json({ sanitizedResponse });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    console.error('[proxy] Gemini request failed:', error, cause);

    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Upstream Gemini API request failed.';

    return NextResponse.json(
      { error: `Gemini API error: ${message}` },
      { status: 502 },
    );
  }
}
