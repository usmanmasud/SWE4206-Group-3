// Creates the tables and adds the sample exams. Safe to run again: it never
// changes a course that already exists.
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { config } from '../src/config.js';

if (!config.databaseUrl) {
  console.error('Set DATABASE_URL in backend/.env first (see .env.example).');
  process.exit(1);
}

const schema = await readFile(new URL('../../exam_assistant.sql', import.meta.url), 'utf8');
const exams = JSON.parse(await readFile(config.examDataFile, 'utf8'));
const client = new pg.Client({ connectionString: config.databaseUrl, connectionTimeoutMillis: 5000 });

try {
  await client.connect();
  await client.query('BEGIN');
  await client.query(schema);
  for (const exam of exams) {
    const { rows } = await client.query(
      'INSERT INTO courses (course_code, course_title) VALUES ($1, $2) ON CONFLICT (course_code) DO NOTHING RETURNING id',
      [exam.code, exam.title],
    );
    if (rows.length === 0) {
      console.log(`${exam.code}: already there, left alone`);
      continue;
    }
    const courseId = rows[0].id;
    for (const topic of exam.topics) {
      await client.query('INSERT INTO topics (course_id, topic) VALUES ($1, $2)', [courseId, topic]);
    }
    await client.query('INSERT INTO exams (course_id, exam_date, exam_time, exam_venue) VALUES ($1, $2, $3, $4)', [
      courseId, exam.date, exam.time, exam.venue,
    ]);
    console.log(`${exam.code}: added`);
  }
  await client.query('COMMIT');
} catch (err) {
  console.error(`Database setup failed, nothing was changed: ${err.message || err.code}`);
  process.exitCode = 1;
} finally {
  await client.end();
}
