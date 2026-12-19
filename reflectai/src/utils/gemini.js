import { filterPrivateEntries, wrapUserDataForPrompt } from './privacy';
import { sanitizeText } from './sanitize';

export const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_TIMEOUT_MS = 10000;

/**
 * Extracts JSON from a Gemini text response (handles optional markdown code fences).
 * @param {string} rawText
 * @returns {unknown}
 */
function parseJsonResponse(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Calls Gemini API with a 10-second timeout and strict privacy filtering.
 * @param {string} apiKey
 * @param {string} prompt
 * @returns {Promise<unknown>}
 */
async function callGeminiJson(apiKey, prompt) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey.trim(),
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');
    return parseJsonResponse(text);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generates validated, evidence-cited insights from privacy-filtered entries using Gemini.
 * Drops any claims citing non-existent IDs. Returns null on failure for silent fallback.
 * @param {string} apiKey
 * @param {Array<object>} allEntries
 * @returns {Promise<Array<object> | null>}
 */
export async function fetchGeminiInsights(apiKey, allEntries) {
  if (!apiKey || !apiKey.trim()) return null;
  const { publicEntries } = filterPrivateEntries(allEntries);
  const validIds = new Set(publicEntries.map((e) => e.id));

  const prompt = [
    'You are ReflectMe, an evidence-strict Year-in-Review Analyst.',
    'Analyze the user data below and return STRICT JSON: an array of 6-8 insight objects.',
    'Each object must have: id (e.g. "INS-01"), category ("pattern" | "turningPoint" | "blindSpot"), title, summary, confidence ("High" | "Moderate" | "Thin Evidence"), evidenceIds (array of exact IDs from <USER_DATA>).',
    'Never invent IDs. For months with < 2 entries, mark confidence as "Thin Evidence".',
    wrapUserDataForPrompt(publicEntries),
  ].join('\n\n');

  try {
    const parsed = await callGeminiJson(apiKey, prompt);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    const validated = parsed
      .map((item, idx) => {
        const cited = Array.isArray(item.evidenceIds)
          ? item.evidenceIds.filter((id) => validIds.has(id))
          : [];
        if (cited.length === 0 && item.confidence !== 'Thin Evidence') {
          return null;
        }
        const category = ['pattern', 'turningPoint', 'blindSpot'].includes(item.category)
          ? item.category
          : 'pattern';
        const confidence = ['High', 'Moderate', 'Thin Evidence'].includes(item.confidence)
          ? item.confidence
          : cited.length >= 3
          ? 'High'
          : 'Moderate';

        return {
          id: sanitizeText(item.id) || `INS-G${idx + 1}`,
          category,
          title: sanitizeText(item.title),
          summary: sanitizeText(item.summary),
          confidence,
          evidenceIds: cited,
          status: 'accepted',
          overrideNote: '',
          engine: 'gemini',
        };
      })
      .filter((x) => x && x.title && x.summary);

    return validated.length > 0 ? validated : null;
  } catch {
    return null;
  }
}

/**
 * Answers a Q&A question using Gemini with strict privacy filtering and ID validation.
 * Returns null on timeout/error/bad JSON so caller falls back locally.
 * @param {string} apiKey
 * @param {string} question
 * @param {Array<object>} allEntries
 * @returns {Promise<{ answer: string, evidenceIds: Array<string>, confidence: string } | null>}
 */
export async function askGeminiQuestion(apiKey, question, allEntries) {
  if (!apiKey || !apiKey.trim()) return null;
  const { publicEntries } = filterPrivateEntries(allEntries);
  const validIds = new Set(publicEntries.map((e) => e.id));

  const prompt = [
    'Answer the user question strictly from <USER_DATA>. Return STRICT JSON:',
    '{ "answer": string, "evidenceIds": string[], "confidence": "High" | "Moderate" | "Thin Evidence" }',
    'Cite only exact IDs present in <USER_DATA>. Admit thin evidence if < 2 entries support the answer.',
    `Question: ${sanitizeText(question)}`,
    wrapUserDataForPrompt(publicEntries),
  ].join('\n\n');

  try {
    const parsed = await callGeminiJson(apiKey, prompt);
    if (!parsed || typeof parsed.answer !== 'string') return null;

    const cited = Array.isArray(parsed.evidenceIds)
      ? parsed.evidenceIds.filter((id) => validIds.has(id))
      : [];
    return {
      answer: sanitizeText(parsed.answer),
      evidenceIds: cited,
      confidence: cited.length >= 3 ? 'High' : cited.length >= 1 ? 'Moderate' : 'Thin Evidence',
    };
  } catch {
    return null;
  }
}
