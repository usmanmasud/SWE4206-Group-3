import { fileURLToPath } from 'node:url';
import path from 'node:path';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = process.env;

function positiveInt(name, fallback) {
  if (!env[name]) return fallback;
  const value = Number(env[name]);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive whole number, got "${env[name]}"`);
  }
  return value;
}

export const config = {
  port: positiveInt('PORT', 3000),
  corsOrigin: env.CORS_ORIGIN || '*',
  modelUrl: (env.MODEL_URL || 'http://127.0.0.1:8080').replace(/\/+$/, ''),
  modelName: env.MODEL_NAME || 'GRAFT-1B-Agentic',
  modelTimeoutMs: positiveInt('MODEL_TIMEOUT_MS', 120_000),
  databaseUrl: env.DATABASE_URL || null,
  examDataFile: path.resolve(backendRoot, env.EXAM_DATA_FILE || 'data/exams.sample.json'),
};
