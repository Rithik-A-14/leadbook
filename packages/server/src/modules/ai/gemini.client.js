import { AppError } from '../../utils/AppError.js';

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

/**
 * Calls Google Gemini generateContent with structured JSON output and
 * automatic retry on transient network or 5xx/429 responses.
 */
export async function callGeminiJson({ prompt, responseSchema, temperature = 0.3 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const primaryModel = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
  const fallbackModel = primaryModel === 'gemini-2.5-flash' ? 'gemini-2.0-flash' : 'gemini-2.5-flash';
  const models = [primaryModel, primaryModel, fallbackModel];
  if (!apiKey) {
    throw new AppError('GEMINI_API_KEY not configured', 500);
  }

  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature,
    },
  });

  let lastError;
  for (let attempt = 0; attempt < models.length; attempt += 1) {
    const model = models[attempt];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(25000),
      });

      if (!response.ok) {
        const errorText = await response.text();
        if (RETRYABLE_STATUSES.has(response.status) && attempt < models.length - 1) {
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
          continue;
        }
        throw new AppError(`Gemini API error (${response.status}): ${errorText}`, 502);
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new AppError('Empty response from Gemini', 502);
      }

      try {
        return JSON.parse(text);
      } catch {
        throw new AppError('Gemini returned invalid JSON', 502);
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
      lastError = err;
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        continue;
      }
    }
  }

  const detail = lastError?.cause?.message || lastError?.message || 'Unknown network error';
  throw new AppError(`Gemini request failed: ${detail}`, 502);
}
