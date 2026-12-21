import { AppError } from '../lib/errors.js';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const API_REVISION = '2026-05-20';
const TIMEOUT_MS = 40_000;
const MAX_OUTPUT_TOKENS = 16_000;

const NOT_SET_UP = 'AI is not set up on this server yet.';
const TRY_AGAIN = 'The AI could not answer this time. Please try again.';

/** Google's messages can hold internal details, so they go to the log and people get a plain sentence. */
function failure(modelName, status, detail) {
  console.error(`[ai] ${modelName} answered ${status}: ${detail}`);
  if (status === 429) return new AppError(503, 'The AI has reached its limit for now. Please try again later.');
  if (status === 401 || status === 403 || /API_KEY_INVALID/.test(detail)) {
    const error = new AppError(503, 'The AI key on this server is not accepted. Ask the owner to check it.');
    return Object.assign(error, { hopeless: true }); // Another model has the same key.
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

/**
 * Starts the first call, and the next one when it fails or is still busy after patienceMs.
 * The backups are quick models, so they get half of that time.
 * The first good answer wins and the other calls are stopped.
 */
function firstAnswer(calls, patienceMs) {
  return new Promise((resolve, reject) => {
    const stop = new AbortController();
    let started = 0;
    let running = 0;
    let timer;

    const finish = (settle, value) => {
      clearTimeout(timer);
      stop.abort();
      settle(value);
    };
    const startNext = () => {
      clearTimeout(timer);
      const call = calls[started++];
      running++;
      if (started < calls.length) timer = setTimeout(startNext, started === 1 ? patienceMs : patienceMs / 2);
      call(stop.signal).then(
        (answer) => finish(resolve, answer),
        (error) => {
          running--;
          if (stop.signal.aborted) return;
          if (error.hopeless || (started === calls.length && running === 0)) finish(reject, error);
          else if (started < calls.length) startNext();
        }
      );
    };
    startNext();
  });
}

/** Gemini, called only from the server so the key never reaches a browser. */
export function createAI({ GEMINI_API_KEY: key, GEMINI_MODEL: model, GEMINI_BACKUP_MODELS: backups }) {
  async function call(modelName, request, stopSignal) {
    let response;
    let body;
    try {
      response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, 'Api-Revision': API_REVISION },
        body: JSON.stringify({ model: modelName, ...request }),
        signal: AbortSignal.any([stopSignal, AbortSignal.timeout(TIMEOUT_MS)]),
      });
      body = await response.text();
    } catch (error) {
      if (!stopSignal.aborted) console.error(`[ai] ${modelName} could not be reached: ${error.message}`);
      throw new AppError(504, 'The AI took too long to answer. Please try again.');
    }
    if (!response.ok) throw failure(modelName, response.status, body.slice(0, 1000));

    try {
      const { status, steps } = JSON.parse(body);
      const text = answerText(steps);
      if (status !== 'completed' || !text) throw new Error(`status ${status}, ${text.length} characters`);
      return request.response_format ? JSON.parse(text) : text;
    } catch (error) {
      throw failure(modelName, response.status, `unusable answer (${error.message})`);
    }
  }

  /**
   * messages: [{ role: 'user' | 'assistant', text }]. With a JSON schema the answer is parsed.
   * patienceMs: how long a normal answer may take before another model is asked as well.
   */
  async function ask({ system, messages, schema, patienceMs = 7000 }) {
    if (!key) throw new AppError(503, NOT_SET_UP);

    const request = {
      store: false, // Google keeps no copy of the conversation for later calls.
      system_instruction: system,
      input: messages.map(toStep),
      generation_config: { thinking_level: 'low', max_output_tokens: MAX_OUTPUT_TOKENS },
      ...(schema && { response_format: { type: 'text', mime_type: 'application/json', schema } }),
    };
    const calls = [model, ...backups].map((name) => (stopSignal) => call(name, request, stopSignal));
    return firstAnswer(calls, patienceMs);
  }

  return { enabled: Boolean(key), ask };
}
