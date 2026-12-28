// Prompting notes, from trying this on the real model: GRAFT-1B copies
// instructions back as if they were the answer ("a practical exercise").
// Showing it worked examples from unrelated subjects fixes that, so the
// examples below matter more than the wording of the instructions.

// Exactly one plain sentence: capital letter first, full stop last, no markup.
// A full stop inside is only allowed in numbers like "Apache 2.0". Without
// that rule the model rambles on until it is cut off, or adds invented web links.
// Sent to the model server as a rule for generating, then checked again here,
// because the model sometimes leaks "<tool_call>" or JSON into its text.
const SENTENCE = '^[A-Z]([^<>{}`"\\\\\\[\\]\\n.]|[0-9][.][0-9]){24,238}[.]$';
const SENTENCE_REGEX = new RegExp(SENTENCE);

const sentence = { type: 'string', pattern: SENTENCE };
const textList = (min, max) => ({ type: 'array', minItems: min, maxItems: max, items: sentence });
const objectOf = (properties) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const isText = (value) => typeof value === 'string' && SENTENCE_REGEX.test(value);
const isTextList = (value) => Array.isArray(value) && value.length > 0 && value.every(isText);

const user = (content) => ({ role: 'user', content });
const example = (content, answer) => [user(content), { role: 'assistant', content: JSON.stringify(answer) }];

const COACH = 'You are a study coach for university students. Reply in plain English. Name real concepts from the topics.';

const TIPS_SCHEMA = objectOf({ preparation: textList(3, 4), revision: textList(2, 3) });

const TIPS_MESSAGES = [
  {
    role: 'system',
    content: `${COACH} For each course, give four tips for preparing for the exam and three revision exercises.`,
  },
  ...example('Course: Plant Biology\nTopics: Photosynthesis; Plant hormones\nQuestion: How do I prepare?', {
    preparation: [
      'Draw the light-dependent reactions and label where ATP and oxygen are produced.',
      'Make a table of auxin, gibberellin and ethylene with one effect of each.',
      'Learn the stages of the Calvin cycle in order, then explain why each one is needed.',
      'Link each hormone to a real example, such as ethylene ripening a banana.',
    ],
    revision: [
      'Sketch how the rate of photosynthesis changes with light, carbon dioxide and temperature.',
      'Close your notes and explain phototropism aloud in under two minutes.',
      'Write three exam questions on plant hormones and answer them the next day.',
    ],
  }),
];

/** The course title stands in when no topics are listed for a course. */
const topicsOf = (exam) => (exam.topics.length > 0 ? exam.topics : [exam.title]);

/** @returns {Promise<{preparation: string[], revision: string[]}>} */
export function generateTips(model, exam, question) {
  const prompt = `Course: ${exam.title}\nTopics: ${topicsOf(exam).join('; ')}\nQuestion: ${question}`;
  return model.generateJson(
    [...TIPS_MESSAGES, user(prompt)],
    TIPS_SCHEMA,
    (reply) => isTextList(reply.preparation) && isTextList(reply.revision),
  );
}

const ACTIVITIES_SCHEMA = objectOf({ learn: sentence, practise: sentence, recall: sentence });

const ACTIVITIES_MESSAGES = [
  {
    role: 'system',
    content: `${COACH} For each topic, give one specific activity for learning it, one for practising it and one for recalling it.`,
  },
  ...example('Course: Plant Biology\nTopic: Photosynthesis', {
    learn: 'Draw the light-dependent reactions and label where ATP and oxygen are produced.',
    practise: 'Predict how the rate changes when light, carbon dioxide or temperature is increased, and sketch each graph.',
    recall: 'Close your notes and explain the Calvin cycle aloud in five steps.',
  }),
  ...example('Course: Introduction to Economics\nTopic: Supply and demand', {
    learn: 'Write your own definitions of demand, supply and equilibrium with one everyday example each.',
    practise: 'Sketch how the price of rice moves after a poor harvest, then after a rise in income.',
    recall: 'From memory, list four things that shift the demand curve and say which way each one moves it.',
  }),
];

/**
 * Asks about one topic at a time: the model card says GRAFT is weak at long
 * plans and does best with one clear task.
 * @returns {Promise<{topic: string, activities: string[]}[]>} activities in learn, practise, recall order
 */
export async function generateTopicActivities(model, exam) {
  const results = [];
  for (const topic of topicsOf(exam)) {
    const reply = await model.generateJson(
      [...ACTIVITIES_MESSAGES, user(`Course: ${exam.title}\nTopic: ${topic}`)],
      ACTIVITIES_SCHEMA,
      (r) => isText(r.learn) && isText(r.practise) && isText(r.recall),
    );
    results.push({ topic, activities: [reply.learn, reply.practise, reply.recall] });
  }
  return results;
}
