import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import { createApp } from '../src/app.js';
import { createJsonExamRepository } from '../src/examRepository.js';
import { createModelClient } from '../src/modelClient.js';

// Real app and real HTTP; only the model server is faked. No weights needed.
const dataFile = new URL('../data/exams.sample.json', import.meta.url);
const listen = (server) => new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));

const TIPS = {
  preparation: ['Draw a branch diagram for a small project.'],
  revision: ['Compare the MIT and GPL licences in a table.'],
};
const ACTIVITIES = {
  learn: 'Write a short definition of each term.',
  practise: 'Resolve a merge conflict in a test repository.',
  recall: 'Close your notes and explain the topic aloud.',
};

let api, base, fakeModel, modelUrl, modelReply, modelRequests, today;

before(async () => {
  fakeModel = http.createServer(async (req, res) => {
    if (req.method === 'GET') return res.end('{}');
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    modelRequests.push(JSON.parse(Buffer.concat(chunks)));
    modelReply(req, res);
  });
  modelUrl = `http://127.0.0.1:${await listen(fakeModel)}`;
  ({ server: api, base } = await start(modelUrl));
});

after(() => {
  for (const server of [api, fakeModel]) {
    server.close();
    server.closeAllConnections();
  }
});

beforeEach(() => {
  today = '2027-01-10';
  modelRequests = [];
  modelReply = (req, res) => {
    const wantsTips = 'preparation' in modelRequests.at(-1).response_format.json_schema.schema.properties;
    sendContent(res, JSON.stringify(wantsTips ? TIPS : ACTIVITIES));
  };
});

async function start(url, timeoutMs = 2000) {
  const app = createApp({
    exams: await createJsonExamRepository(dataFile),
    model: createModelClient({ url, name: 'test', timeoutMs }),
    today: () => today,
  });
  const server = http.createServer(app);
  return { server, base: `http://127.0.0.1:${await listen(server)}` };
}

function sendContent(res, content) {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ choices: [{ message: { content } }] }));
}

async function chat(message, intent, url = base) {
  const res = await fetch(`${url}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, intent }),
  });
  return { status: res.status, body: await res.json() };
}

test('AC1/AC2: lookup returns the stored record and does not call the model', async () => {
  for (const message of ['When is SWE4206 examination?', 'when is swe4206 exam', 'SWE 4206']) {
    const { status, body } = await chat(message);
    assert.equal(status, 200);
    assert.equal(body.type, 'exam');
    assert.equal(body.exam.date, '2027-01-15');
    assert.equal(body.exam.dateLabel, '15 January 2027');
    assert.equal(body.exam.time, '10:00 AM');
    assert.equal(body.exam.venue, 'Computer Science Hall');
  }
  assert.equal(modelRequests.length, 0);
});

test('AC3: unlisted course gives no exam details, for every use case', async () => {
  for (const message of ['When is BIO1010 exam?', 'tips for BIO1010', 'study plan for BIO1010']) {
    const { body } = await chat(message);
    assert.equal(body.type, 'course_not_found');
    assert.match(body.reply, /Course not found/);
    assert.equal(body.exam, undefined);
  }
  assert.equal(modelRequests.length, 0);
});

test('AC4: asks for the course code, and the answer continues the same use case', async () => {
  assert.equal((await chat('When is my exam?')).body.intent, 'exam_lookup');
  assert.equal((await chat('exam')).body.type, 'course_needed');
  const first = (await chat('How should I revise?')).body;
  assert.equal(first.type, 'course_needed');
  assert.equal(first.intent, 'study_tips');
  assert.equal((await chat('swe4206', first.intent)).body.type, 'study_tips');
});

test('AC5: tips are based on the listed topics', async () => {
  const { body } = await chat('How should I prepare for SWE4206?');
  assert.deepEqual(body.tips, TIPS);
  assert.ok(body.note);
  const prompt = modelRequests[0].messages.at(-1).content;
  for (const topic of body.exam.topics) assert.ok(prompt.includes(topic));
});

test('AC6: plan never has more days than remain', async () => {
  let { body } = await chat('Create a study plan for SWE4206');
  assert.equal(body.plan.daysRemaining, 5);
  assert.equal(body.plan.days.length, 5);
  assert.equal(body.plan.days.at(-1).date, '2027-01-14');
  ({ body } = await chat('Create a 3-day study plan for SWE4206'));
  assert.equal(body.plan.days.length, 3);
  ({ body } = await chat('Create a 90 day study plan for SWE4206'));
  assert.equal(body.plan.days.length, 5);
});

test('AC7: plan on or after the exam date', async () => {
  today = '2027-01-16';
  const { body } = await chat('study plan for SWE4206');
  assert.equal(body.type, 'exam_passed');
  assert.match(body.reply, /has passed/);
  today = '2027-01-15';
  assert.equal((await chat('study plan for SWE4206')).body.type, 'exam_today');
});

test('AC8: empty and over-long messages are rejected', async () => {
  for (const message of ['', '   ', undefined]) {
    const { status, body } = await chat(message);
    assert.equal(status, 400);
    assert.equal(body.error.code, 'EMPTY_MESSAGE');
  }
  for (const length of [501, 50_000]) {
    const { status, body } = await chat('a'.repeat(length));
    assert.equal(status, 400);
    assert.equal(body.error.code, 'MESSAGE_TOO_LONG');
  }
  assert.equal((await chat('a'.repeat(500))).status, 200);
});

test('invalid requests get a JSON error', async () => {
  assert.equal((await chat(42)).body.error.code, 'INVALID_REQUEST');
  assert.equal((await chat('SWE4206', 'nonsense')).body.error.code, 'INVALID_REQUEST');
  const bad = await fetch(`${base}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error.code, 'INVALID_REQUEST');
  assert.equal((await fetch(`${base}/nope`)).status, 404);
});

test('AC9: with the model stopped, tips fail readably and lookup still works', async (t) => {
  t.mock.method(console, 'error', () => {});
  const closed = http.createServer();
  const port = await listen(closed);
  await new Promise((resolve) => closed.close(resolve));
  const { server, base: url } = await start(`http://127.0.0.1:${port}`);
  t.after(() => { server.close(); server.closeAllConnections(); });

  const { status, body } = await chat('tips for SWE4206', undefined, url);
  assert.equal(status, 503);
  assert.equal(body.error.code, 'MODEL_UNAVAILABLE');
  assert.equal((await chat('When is SWE4206 exam?', undefined, url)).body.type, 'exam');
  assert.equal((await (await fetch(`${url}/api/health`)).json()).model, 'offline');
  assert.equal((await (await fetch(`${base}/api/health`)).json()).model, 'ready');
});

test('a slow model times out with a readable error', async (t) => {
  t.mock.method(console, 'error', () => {});
  modelReply = () => {};
  const { server, base: url } = await start(modelUrl, 100);
  t.after(() => { server.close(); server.closeAllConnections(); });
  const { status, body } = await chat('tips for SWE4206', undefined, url);
  assert.equal(status, 504);
  assert.equal(body.error.code, 'MODEL_TIMEOUT');
});

test('a bad model reply is retried once, then reported', async (t) => {
  t.mock.method(console, 'error', () => {});
  modelReply = (req, res) => sendContent(res, modelRequests.length === 1 ? '{"prepar' : JSON.stringify(TIPS));
  assert.equal((await chat('tips for SWE4206')).status, 200);
  modelRequests = [];
  const leaked = { ...TIPS, revision: ['Practise this <tool_call></tool_call> until you can do it.'] };
  modelReply = (req, res) => sendContent(res, JSON.stringify(leaked));
  const { status, body } = await chat('tips for SWE4206');
  assert.equal(status, 502);
  assert.equal(body.error.code, 'MODEL_BAD_RESPONSE');
  assert.equal(modelRequests.length, 2);
});


test('health reports offline when the model server responds with HTTP 503', async (t) => {
  const unavailableModel = http.createServer((req, res) => {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end('{}');
  });

  const port = await listen(unavailableModel);
  const { server, base: url } = await start(`http://127.0.0.1:${port}`);

  t.after(() => {
    server.close();
    server.closeAllConnections();
    unavailableModel.close();
    unavailableModel.closeAllConnections();
  });

  const response = await fetch(`${url}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: 'ok',
    model: 'offline',
  });
});

