export const INTENTS = ['exam_lookup', 'study_tips', 'study_plan'];

export function normaliseCode(code) {
  return code.toUpperCase().replace(/[\s-]+/g, '');
}

// Ordinary words that can sit before a number: "in 2027", "15 Jan 2027", "my 300 level".
const NOT_COURSE_PREFIXES = new Set(
  ('A AN AND AT BY DAY FOR FROM IN IS IT ME MY NEXT OF ON OR ROOM THE THIS TO TOP WITH YEAR ' +
    'EXAM HALL JAN FEB MAR APR MAY JUN JUNE JUL JULY AUG SEP SEPT OCT NOV DEC').split(' '),
);

/** First course code in the text ("swe4206", "SWE 4206", "Swe-4206"), normalised, or null. */
export function findCourseCode(text) {
  for (const [, prefix, number] of text.matchAll(/\b([a-z]{2,4})[\s-]*(\d{3,4})\b/gi)) {
    if (!NOT_COURSE_PREFIXES.has(prefix.toUpperCase())) return normaliseCode(prefix + number);
  }
  return null;
}

/**
 * Which use case the words ask for, or null when they don't say.
 * Rules rather than the model: they are instant, predictable, and keep exam
 * lookup working while the model is offline.
 */
export function detectIntent(text) {
  if (/\b(plan|schedule|timetable)\b/i.test(text) && /\b(study|revision|revis\w+|plan)\b/i.test(text)) {
    return 'study_plan';
  }
  if (/\b(tips?|advice|prepar\w*|revis\w*|study\w*|pass)\b/i.test(text)) return 'study_tips';
  if (/\b(when|where|date|time|venue|timetable|schedule)\b/i.test(text)) return 'exam_lookup';
  return null;
}

/** "a 4-day plan" -> 4; null when no length was asked for. */
export function findRequestedDays(text) {
  const days = Number(text.match(/\b(\d{1,3})[\s-]*days?\b/i)?.[1]);
  return days > 0 ? days : null;
}
