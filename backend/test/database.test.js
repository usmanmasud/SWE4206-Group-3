import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { createChatService } from '../src/chatService.js';
import { createPostgresExamRepository } from '../src/examRepository.js';

// PGlite is PostgreSQL running in memory, so no database server is needed.
let db, exams;

before(async () => {
  db = new PGlite();
  await db.exec(await readFile(new URL('../../exam_assistant.sql', import.meta.url), 'utf8'));
  await db.exec(`
    INSERT INTO courses (course_code, course_title) VALUES
      ('SWE4206', 'Open-Source Software'), ('GST101', 'No Topics'), ('GST102', 'No Exam');
    INSERT INTO topics (course_id, topic) VALUES (1, 'Git'), (1, 'Licensing');
    INSERT INTO exams (course_id, exam_date, exam_time, exam_venue) VALUES
      (1, '2027-01-15', '10:00 AM', 'Computer Science Hall'), (2, '2027-01-15', '2:00 PM', 'Hall B');
  `);
  exams = createPostgresExamRepository(db);
});

after(() => db.close());

test('a course is read from the tables exactly as stored', async () => {
  assert.deepEqual(await exams.findByCode('SWE4206'), {
    code: 'SWE4206',
    title: 'Open-Source Software',
    date: '2027-01-15',
    time: '10:00 AM',
    venue: 'Computer Science Hall',
    topics: ['Git', 'Licensing'],
  });
});

test('unknown courses and courses without an exam are not found', async () => {
  assert.equal(await exams.findByCode('BIO1010'), null);
  assert.equal(await exams.findByCode('GST102'), null);
});

test('a course without topics still gets a plan, based on its title', async () => {
  const model = { generateJson: async () => ({ learn: 'a', practise: 'b', recall: 'c' }) };
  const reply = createChatService({ exams, model, today: () => '2027-01-10' });
  const { type, plan } = await reply('study plan for GST101');
  assert.equal(type, 'study_plan');
  assert.equal(plan.days.length, 5);
  assert.deepEqual(plan.days[0].topics, ['No Topics']);
});
