import OpenAI from 'openai';
import { z } from 'zod';
import type { Evaluation, Suggestion } from '../types';

let _openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _openai;
}

const SuggestionSchema = z.object({
  sid: z.string(),
  original: z.string(),
  proposed: z.string(),
  rationale: z.string(),
});

const EvaluationSchema = z.object({
  clarity: z.number().min(0).max(1),
  tone: z.number().min(0).max(1),
  originality: z.number().min(0).max(1),
  comments: z.array(z.string()),
});

const ResponseSchema = z.object({
  evaluation: EvaluationSchema,
  suggestions: z.array(SuggestionSchema),
});

export async function getSuggestions(
  text: string
): Promise<{ evaluation: Evaluation; suggestions: Suggestion[] }> {
  const response = await getOpenAI().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a literary editor. Given a tale paragraph, return ONLY a JSON object with this exact shape:
{
  "evaluation": { "clarity": <0-1>, "tone": <0-1>, "originality": <0-1>, "comments": ["..."] },
  "suggestions": [
    { "sid": "s1", "original": "<single sentence from text>", "proposed": "<improved version>", "rationale": "<why>" }
  ]
}
Return 3–5 suggestions. Each "original" must be a single sentence that exists verbatim in the text. No markdown, no extra keys.`,
      },
      { role: 'user', content: text },
    ],
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new AppError('Empty response from AI', 502);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new AppError('Invalid AI response format', 502);
  }

  const result = ResponseSchema.safeParse(parsed);
  if (!result.success) {
    throw new AppError('Invalid AI response format', 502);
  }

  return {
    evaluation: result.data.evaluation,
    suggestions: filterHallucinatedSuggestions(text, result.data.suggestions),
  };
}

export function filterHallucinatedSuggestions(
  text: string,
  suggestions: Suggestion[]
): Suggestion[] {
  return suggestions.filter((s) => text.includes(s.original));
}

export function applyDecisions(
  text: string,
  decisions: { action: string; original: string; proposed: string }[]
): string {
  let result = text;
  for (const d of decisions) {
    if (d.action === 'approve') {
      if (result.includes(d.original)) {
        result = result.replace(d.original, d.proposed);
      }
    }
  }
  return result;
}

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}
