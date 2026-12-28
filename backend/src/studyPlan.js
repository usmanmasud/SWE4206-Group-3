import { addDays } from './dates.js';

const ROUND_TITLES = ['Learn', 'Practise', 'Recall'];

/**
 * Lays topics out over the days available. The schedule is built here, not by
 * the model, so it can never contain more days than remain before the exam.
 *
 * The last day is always a full review. Earlier days go round the topics:
 * first learning each one, then practising, then recalling from memory.
 *
 * @param {{topic: string, activities: string[]}[]} topicActivities
 *        three activities per topic, in ROUND_TITLES order
 */
export function buildSchedule(topicActivities, days, startDate) {
  const schedule = [];
  const studyDays = days - 1;
  const topicCount = topicActivities.length;

  for (let i = 0; i < studyDays; i++) {
    let round = 0;
    let todays;
    if (studyDays < topicCount) {
      // Fewer days than topics: share all the topics out between the days.
      todays = topicActivities.slice(
        Math.floor((i * topicCount) / studyDays),
        Math.floor(((i + 1) * topicCount) / studyDays),
      );
    } else {
      todays = [topicActivities[i % topicCount]];
      round = Math.floor(i / topicCount);
      if (round > 2) round = 1 + ((round - 1) % 2); // keep alternating practise / recall
    }
    schedule.push({
      title: ROUND_TITLES[round],
      topics: todays.map((t) => t.topic),
      activities: todays.map((t) => t.activities[round]),
    });
  }

  schedule.push({
    title: 'Final review',
    topics: topicActivities.map((t) => t.topic),
    activities: ['Go over your notes on every topic and revisit your weak spots.', 'Rest well before the exam.'],
  });

  return schedule.map((entry, i) => ({ day: i + 1, date: addDays(startDate, i), ...entry }));
}
