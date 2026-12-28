import pg from 'pg';
import { createApp } from './app.js';
import { config } from './config.js';
import { createJsonExamRepository, createPostgresExamRepository } from './examRepository.js';
import { createModelClient } from './modelClient.js';

const exams = config.databaseUrl ? await connectDatabase(config.databaseUrl) : await createJsonExamRepository(config.examDataFile);

const model = createModelClient({
  url: config.modelUrl,
  name: config.modelName,
  timeoutMs: config.modelTimeoutMs,
});

createApp({ exams, model, corsOrigin: config.corsOrigin }).listen(config.port, (err) => {
  if (err) throw err;
  console.log(`Exam Assistant API: http://localhost:${config.port}`);
  console.log(`Exam data from: ${config.databaseUrl ? 'PostgreSQL' : `${config.examDataFile} (sample data)`}`);
  console.log(`Expecting the model at: ${config.modelUrl}`);
});

async function connectDatabase(connectionString) {
  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 5000 });
  // Without a listener, losing an idle connection would stop the whole app.
  pool.on('error', (err) => console.error('Database connection lost:', err.message));

  const repository = createPostgresExamRepository(pool);
  try {
    await repository.findByCode(''); // fail at startup, not on a student's first question
  } catch (err) {
    console.error(`Could not read exam data from PostgreSQL: ${err.message || err.code}`);
    console.error('Check DATABASE_URL, that PostgreSQL is running, and that "npm run db:setup" has been run.');
    process.exit(1);
  }
  return repository;
}
