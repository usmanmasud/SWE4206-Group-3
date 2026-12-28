import { daysBetween, formatDate, todayIso } from './dates.js';
import { detectIntent, findCourseCode, findRequestedDays } from './parseMessage.js';
import { generateTips, generateTopicActivities } from './studyContent.js';
import { buildSchedule } from './studyPlan.js';

const GUIDANCE_NOTE = 'This is guidance only. Check it against your course materials.';

const ASK_FOR_COURSE = {
  exam_lookup: 'Which course is the exam for? Please send the course code, e.g. SWE4206.',
  study_tips: 'Which course would you like study tips for? Please send the course code, e.g. SWE4206.',
  study_plan: 'Which course would you like a study plan for? Please send the course code, e.g. SWE4206.',
};

export function createChatService({ exams, model, today = todayIso }) {
  /**
   * @param {string} message
   * @param {string} [selectedIntent] use-case button pressed, or the intent of an unanswered question
   */
  return async function reply(message, selectedIntent) {
    const code = findCourseCode(message);
    // What the student typed wins over the button; a bare course code means a lookup.
    const intent = detectIntent(message) ?? selectedIntent ?? (code || /\bexam/i.test(message) ? 'exam_lookup' : null);

    if (!intent) {
      return {
        type: 'help',
        reply: 'I can find an exam, give study tips or make a study plan. Tell me which one, with a course code, e.g. "When is the SWE4206 exam?"',
      };
    }
    if (!code) return { type: 'course_needed', intent, reply: ASK_FOR_COURSE[intent] };

    const record = await exams.findByCode(code);
    if (!record) {
      return {
        type: 'course_not_found',
        intent,
        courseCode: code,
        reply: `Course not found. ${code} is not listed in the available examination data. Check the course code and try again.`,
      };
    }

    const exam = { ...record, dateLabel: formatDate(record.date) };
    if (intent === 'exam_lookup') {
      return { type: 'exam', intent, exam, reply: `Here are the examination details for ${exam.code}.` };
    }
    if (intent === 'study_tips') {
      const tips = await generateTips(model, exam, message);
      return { type: 'study_tips', intent, exam, tips, note: GUIDANCE_NOTE, reply: `Here are study tips for ${exam.code}.` };
    }
    return studyPlan(exam, message);
  };

  async function studyPlan(exam, message) {
    const intent = 'study_plan';
    const startDate = today();
    const daysRemaining = daysBetween(startDate, exam.date);

    if (daysRemaining < 0) {
      return { type: 'exam_passed', intent, exam, reply: `The ${exam.code} exam date (${exam.dateLabel}) has passed, so I can't make a study plan for it.` };
    }
    if (daysRemaining === 0) {
      return { type: 'exam_today', intent, exam, reply: `The ${exam.code} exam is today, so there are no days left to plan. Good luck!` };
    }

    const days = Math.min(findRequestedDays(message) ?? daysRemaining, daysRemaining);
    const activities = await generateTopicActivities(model, exam);
    return {
      type: 'study_plan',
      intent,
      exam,
      plan: { daysRemaining, days: buildSchedule(activities, days, startDate) },
      note: GUIDANCE_NOTE,
      reply: `Here is a ${days}-day study plan for ${exam.code}.`,
    };
  }
}
