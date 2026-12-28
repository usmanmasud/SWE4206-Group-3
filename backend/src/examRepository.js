import { readFile } from 'node:fs/promises';
import { normaliseCode } from './parseMessage.js';

/**
 * @typedef {object} Exam
 * @property {string} code     e.g. "SWE4206"
 * @property {string} title
 * @property {string} date     "YYYY-MM-DD" (a string, never a JS Date)
 * @property {string} time     shown to students exactly as stored
 * @property {string} venue    shown to students exactly as stored
 * @property {string[]} topics
 */

/**
 * An exam repository is any object with:
 *   findByCode(code: string): Promise<Exam | null>
 * `code` arrives normalised: upper case, no spaces or hyphens.
 *
 * This JSON version serves the sample data, for running without a database.
 */
export async function createJsonExamRepository(file) {
  const exams = JSON.parse(await readFile(file, 'utf8'));
  const byCode = new Map(exams.map((exam) => [normaliseCode(exam.code), exam]));
  return {
    async findByCode(code) {
      return byCode.get(code) ?? null;
    },
  };
}

// to_char keeps the date as text: pg would otherwise turn it into a Date object,
// which can move to the day before or after in another time zone.
const FIND_BY_CODE = `
  SELECT c.course_code AS code,
         c.course_title AS title,
         to_char(e.exam_date, 'YYYY-MM-DD') AS date,
         e.exam_time AS time,
         e.exam_venue AS venue,
         ARRAY(SELECT t.topic FROM topics t WHERE t.course_id = c.id ORDER BY t.id) AS topics
  FROM courses c
  JOIN exams e ON e.course_id = c.id
  WHERE c.course_code = $1`;

/**
 * Reads the tables defined in exam_assistant.sql.
 * A course with no row in `exams` counts as not found.
 * @param {{query: (sql: string, params: any[]) => Promise<{rows: any[]}>}} db e.g. a pg Pool
 */
export function createPostgresExamRepository(db) {
  return {
    async findByCode(code) {
      const { rows } = await db.query(FIND_BY_CODE, [code]);
      return rows[0] ?? null;
    },
  };
}
