import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysBetween, formatDate } from '../src/dates.js';
import { detectIntent, findCourseCode, findRequestedDays } from '../src/parseMessage.js';
import { buildSchedule } from '../src/studyPlan.js';

test('AC2: course codes are found in any case and spacing', () => {
  for (const text of ['when is swe4206', 'SWE 4206 exam', 'Swe-4206?', 'exam for swe  4206']) {
    assert.equal(findCourseCode(text), 'SWE4206', text);
  }
});

test('ordinary words before numbers are not course codes', () => {
  for (const text of ['when is my exam in 2027', 'exam on 15 Jan 2027', 'is it for 300 level?', 'exam']) {
    assert.equal(findCourseCode(text), null, text);
  }
});

test('intent is recognised from the wording', () => {
  const cases = {
    'When is SWE4206 examination?': 'exam_lookup',
    'exam timetable for SWE4206': 'exam_lookup',
    'How should I prepare for SWE4206?': 'study_tips',
    'Create a revision plan for SWE4206.': 'study_plan',
    'make me a study timetable': 'study_plan',
    'Create a study plan before the exam date': 'study_plan',
    SWE4206: null,
    hello: null,
  };
  for (const [text, intent] of Object.entries(cases)) assert.equal(detectIntent(text), intent, text);
});

test('requested plan length', () => {
  assert.equal(findRequestedDays('Create a 4-day study plan for CSC 301'), 4);
  assert.equal(findRequestedDays('plan for 10 days'), 10);
  assert.equal(findRequestedDays('0 day plan'), null);
  assert.equal(findRequestedDays('plan for SWE4206'), null);
});

test('dates', () => {
  assert.equal(daysBetween('2027-01-10', '2027-01-15'), 5);
  assert.equal(daysBetween('2027-01-16', '2027-01-15'), -1);
  assert.equal(formatDate('2027-01-15'), '15 January 2027');
});

test('schedule has exactly the days given, covers every topic and ends the day before the exam', () => {
  for (let topicCount = 1; topicCount <= 6; topicCount++) {
    const topics = Array.from({ length: topicCount }, (_, i) => ({ topic: `T${i}`, activities: ['a', 'b', 'c'] }));
    for (let days = 1; days <= 40; days++) {
      const plan = buildSchedule(topics, days, '2027-01-01');
      assert.equal(plan.length, days);
      assert.deepEqual(plan.map((d) => d.day), Array.from({ length: days }, (_, i) => i + 1));
      assert.equal(daysBetween('2027-01-01', plan.at(-1).date), days - 1);
      assert.equal(plan.at(-1).title, 'Final review');
      assert.ok(plan.every((d) => d.topics.length && d.activities.length && d.activities.every(Boolean)));
      if (days > 1) {
        const studied = new Set(plan.slice(0, -1).flatMap((d) => d.topics));
        assert.equal(studied.size, topicCount);
      }
    }
  }
});
