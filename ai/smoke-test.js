/**
 * Smoke test for the GRAFT-1B-Agentic model server.
 * Run with: node ai/smoke-test.js
 * The model server must be running on http://127.0.0.1:8080 (default).
 */

const MODEL_URL = process.env.MODEL_URL || 'http://127.0.0.1:8080';
const MODEL_NAME = process.env.MODEL_NAME || 'GRAFT-1B-Agentic';
const TIMEOUT_MS = 120_000;

const EXAM = {
  title: 'Open-Source Software Development and Applications',
  topics: ['Version control & distributed Git workflows', 'Open-source licensing & compliance'],
};

// ── helpers ──────────────────────────────────────────────────────────────────

async function post(messages, schema) {
  const res = await fetch(`${MODEL_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL_NAME,
      messages,
      response_format: { type: 'json_schema', json_schema: { name: 'reply', strict: true, schema } },
      temperature: 0.6,
      top_p: 0.95,
      top_k: 40,
      min_p: 0.05,
      repeat_penalty: 1.1,
      max_tokens: 1200,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Model server returned HTTP ${res.status}`);
  const body = await res.json();
  return JSON.parse(body.choices[0].message.content);
}

const sentence = { type: 'string', pattern: '^[A-Z].{23,237}[.]$' };
const textList = (min, max) => ({ type: 'array', minItems: min, maxItems: max, items: sentence });
const obj = (props) => ({ type: 'object', properties: props, required: Object.keys(props), additionalProperties: false });

// ── checks ────────────────────────────────────────────────────────────────────

async function checkHealth() {
  const res = await fetch(`${MODEL_URL}/v1/models`, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`Health check failed: HTTP ${res.status}`);
  await res.body?.cancel();
}

async function checkTips() {
  const schema = obj({ preparation: textList(3, 4), revision: textList(2, 3) });
  const system = 'You are a study coach for university students. Reply in plain English. Name real concepts from the topics.';
  const prompt = `Course: ${EXAM.title}\nTopics: ${EXAM.topics.join('; ')}\nQuestion: How do I prepare?`;
  const reply = await post([{ role: 'system', content: system }, { role: 'user', content: prompt }], schema);
  if (!Array.isArray(reply.preparation) || reply.preparation.length < 3) throw new Error('Tips: preparation list missing or too short');
  if (!Array.isArray(reply.revision) || reply.revision.length < 2) throw new Error('Tips: revision list missing or too short');
  return reply;
}

async function checkActivities() {
  const schema = obj({ learn: sentence, practise: sentence, recall: sentence });
  const system = 'You are a study coach for university students. For each topic, give one specific activity for learning it, one for practising it and one for recalling it.';
  const prompt = `Course: ${EXAM.title}\nTopic: ${EXAM.topics[0]}`;
  const reply = await post([{ role: 'system', content: system }, { role: 'user', content: prompt }], schema);
  if (!reply.learn || !reply.practise || !reply.recall) throw new Error('Activities: missing learn/practise/recall fields');
  return reply;
}

// ── main ──────────────────────────────────────────────────────────────────────

let failed = false;

async function run(label, fn) {
  process.stdout.write(`${label.padEnd(14)}`);
  try {
    const result = await fn();
    if (label.startsWith('Study tips')) {
      console.log(`OK  (preparation: ${result.preparation.length} tips, revision: ${result.revision.length} tips)`);
    } else if (label.startsWith('Study plan')) {
      console.log(`OK  (learn / practise / recall activities generated)`);
    } else {
      console.log('OK');
    }
  } catch (err) {
    console.log(`FAIL — ${err.message}`);
    failed = true;
  }
}

await run('Model server:', checkHealth);
await run('Study tips:', checkTips);
await run('Study plan:', checkActivities);

if (failed) {
  console.error('\nOne or more checks failed. Make sure the model server is running (see ai/README.md).');
  process.exit(1);
} else {
  console.log('\nAll checks passed.');
}
