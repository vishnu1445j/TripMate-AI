import { AppError } from '../lib/errors.js';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const API_REVISION = '2026-05-20';
const TIMEOUT_MS = 40_000;
const TRIES = 2;
const MAX_OUTPUT_TOKENS = 16_000;

const NOT_SET_UP = 'AI is not set up on this server yet.';
const TRY_AGAIN = 'The AI could not answer this time. Please try again.';

/** Google's messages can hold internal details, so they go to the log and people get a plain sentence. */
function failure(status, detail) {
  console.error(`[ai] Gemini answered ${status}: ${detail}`);
  if (status === 429) return new AppError(503, 'The AI has reached its limit for now. Please try again later.');
  if (status === 401 || status === 403 || /API_KEY_INVALID/.test(detail)) {
    return new AppError(503, 'The AI key on this server is not accepted. Ask the owner to check it.');
  }
  return new AppError(502, TRY_AGAIN);
}

const toStep = ({ role, text }) => ({
  type: role === 'user' ? 'user_input' : 'model_output',
  content: [{ type: 'text', text }],
});

const answerText = (steps = []) =>
  steps
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('')
    .trim();

/** Gemini, called only from the server so the key never reaches a browser. */
export function createAI({ GEMINI_API_KEY: key, GEMINI_MODEL: model }) {
  /** Now and then Gemini never answers or is overloaded. A second try then usually works at once. */
  async function send(body) {
    for (let attempt = 1; ; attempt++) {
      try {
        const response = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, 'Api-Revision': API_REVISION },
          body,
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (response.status < 500 || attempt === TRIES) return { response, body: await response.text() };
        console.warn(`[ai] Gemini answered ${response.status}, trying again`);
      } catch (error) {
        console.error(`[ai] Gemini could not be reached: ${error.message}`);
        if (attempt === TRIES) throw new AppError(504, 'The AI took too long to answer. Please try again.');
      }
    }
  }

  /** messages: [{ role: 'user' | 'assistant', text }]. With a JSON schema the answer is parsed. */
  async function ask({ system, messages, schema }) {
    if (!key) throw new AppError(503, NOT_SET_UP);

    const { response, body } = await send(
      JSON.stringify({
        model,
        store: false, // Google keeps no copy of the conversation for later calls.
        system_instruction: system,
        input: messages.map(toStep),
        generation_config: { thinking_level: 'low', max_output_tokens: MAX_OUTPUT_TOKENS },
        ...(schema && { response_format: { type: 'text', mime_type: 'application/json', schema } }),
      })
    );
    if (!response.ok) throw failure(response.status, body.slice(0, 1000));

    try {
      const { status, steps } = JSON.parse(body);
      const text = answerText(steps);
      if (status !== 'completed' || !text) throw new Error(`status ${status}, ${text.length} characters`);
      return schema ? JSON.parse(text) : text;
    } catch (error) {
      throw failure(response.status, `unusable answer (${error.message})`);
    }
  }

  return { enabled: Boolean(key), ask };
}
