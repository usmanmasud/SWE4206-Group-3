import { AppError } from './errors.js';

/**
 * Talks to a local server with an OpenAI-style API (llama.cpp's llama-server).
 * No hosted AI service is involved.
 */
export function createModelClient({ url, name, timeoutMs }) {
  async function requestJson(messages, schema) {
    let response;
    let body;
    try {
      response = await fetch(`${url}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: name,
          messages,
          // Forces the reply to match the schema, which a 1B model won't do reliably by itself.
          response_format: { type: 'json_schema', json_schema: { name: 'reply', strict: true, schema } },
          // Sampling values recommended on the GRAFT-1B-Agentic model card.
          temperature: 0.6,
          top_p: 0.95,
          top_k: 40,
          min_p: 0.05,
          repeat_penalty: 1.1,
          max_tokens: 1200,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.ok) body = await response.json();
    } catch (cause) {
      if (cause.name === 'TimeoutError') {
        throw new AppError(504, 'MODEL_TIMEOUT', 'The local AI model took too long to answer. Please try again.', { cause });
      }
      throw unavailable(cause);
    }
    if (!response.ok) throw unavailable(new Error(`Model server returned HTTP ${response.status}`));

    try {
      return JSON.parse(body.choices[0].message.content);
    } catch {
      return null; // cut off or not JSON
    }
  }

  return {
    /**
     * Returns the model's reply as an object that passes `isValid`.
     * Retries once, because sampling makes an occasional bad reply normal.
     */
    async generateJson(messages, schema, isValid) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const result = await requestJson(messages, schema);
        if (result !== null && isValid(result)) return result;
      }
      throw new AppError(502, 'MODEL_BAD_RESPONSE', 'The local AI model gave an unusable answer. Please try again.');
    },

    async isAvailable() {
      try {
        const response = await fetch(`${url}/v1/models`, { signal: AbortSignal.timeout(2000) });
        await response.body?.cancel();
        return response.ok;
      } catch {
        return false;
      }
    },
  };
}

function unavailable(cause) {
  return new AppError(
    503,
    'MODEL_UNAVAILABLE',
    'The local AI assistant could not process your request right now. Check that the local model is running and try again.',
    { cause },
  );
}
