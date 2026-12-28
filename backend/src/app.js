import cors from 'cors';
import express from 'express';
import { createChatService } from './chatService.js';
import { AppError } from './errors.js';
import { INTENTS } from './parseMessage.js';

export const MAX_MESSAGE_LENGTH = 500;

/** Dependencies are passed in so tests can fake them and storage can be swapped. */
export function createApp({ exams, model, today, corsOrigin = '*' }) {
  const app = express();
  const reply = createChatService({ exams, model, today });

  app.disable('x-powered-by');
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', async (req, res) => {
    res.json({ status: 'ok', model: (await model.isAvailable()) ? 'ready' : 'offline' });
  });

  app.post('/api/chat', async (req, res) => {
    const { message, intent } = validate(req.body);
    res.json(await reply(message, intent));
  });

  app.use((req, res, next) => next(new AppError(404, 'NOT_FOUND', 'That address does not exist.')));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const known = toAppError(err);
    if (known.status >= 500) console.error(err);
    res.status(known.status).json({ error: { code: known.code, message: known.message } });
  });

  return app;
}

function validate(body) {
  const { message, intent } = body ?? {};
  if (message !== undefined && message !== null && typeof message !== 'string') {
    throw new AppError(400, 'INVALID_REQUEST', '"message" must be text.');
  }
  if (!message?.trim()) {
    throw new AppError(400, 'EMPTY_MESSAGE', 'Please type a question before sending.');
  }
  if (message.length > MAX_MESSAGE_LENGTH) throw tooLong();
  if (intent !== undefined && intent !== null && !INTENTS.includes(intent)) {
    throw new AppError(400, 'INVALID_REQUEST', `"intent" must be one of: ${INTENTS.join(', ')}.`);
  }
  return { message: message.trim(), intent: intent ?? undefined };
}

function tooLong() {
  return new AppError(400, 'MESSAGE_TOO_LONG', `Your message is too long. Please keep it to ${MAX_MESSAGE_LENGTH} characters or fewer.`);
}

function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.type === 'entity.too.large') return tooLong();
  if (err.type === 'entity.parse.failed') return new AppError(400, 'INVALID_REQUEST', 'The request body is not valid JSON.');
  if (err.status >= 400 && err.status < 500) return new AppError(err.status, 'INVALID_REQUEST', 'The request could not be read.');
  return new AppError(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.');
}
