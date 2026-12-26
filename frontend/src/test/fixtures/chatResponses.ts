import type { ChatResponse, ExamRecord } from '@/types/chat.types'

export const swe4206Exam: ExamRecord = {
  code: 'SWE4206',
  title: 'Open-Source Software Development and Applications',
  date: '2027-01-15',
  dateLabel: '15 January 2027',
  time: '10:00 AM',
  venue: 'Computer Science Hall',
  topics: [
    'Version control & distributed Git workflows',
    'Open-source licensing & compliance',
    'Community governance & contribution models',
    'Continuous integration & issue triage',
  ],
}

export const csc301Exam: ExamRecord = {
  code: 'CSC301',
  title: 'Algorithms and Data Structures',
  date: '2027-01-12',
  dateLabel: '12 January 2027',
  time: '09:00 AM – 12:00 PM',
  venue: 'Main Science Hall B, Room 204',
  topics: [
    'Asymptotic notation & recurrences',
    'Trees, heaps & graph traversal',
    'Dynamic programming & greedy algorithms',
  ],
}

const GUIDANCE_NOTE =
  'This is guidance only. Check it against your course materials.'

export const helpResponse: ChatResponse = {
  type: 'help',
  reply:
    'I can find an exam, give study tips or make a study plan. Tell me which one, with a course code, e.g. "When is the SWE4206 exam?"',
}

export const courseNeededResponse: ChatResponse = {
  type: 'course_needed',
  intent: 'study_tips',
  reply:
    'Which course would you like study tips for? Please send the course code, e.g. SWE4206.',
}

export const courseNotFoundResponse: ChatResponse = {
  type: 'course_not_found',
  intent: 'exam_lookup',
  courseCode: 'BIO1010',
  reply:
    'Course not found. BIO1010 is not listed in the available examination data. Check the course code and try again.',
}

export const examResponse: ChatResponse = {
  type: 'exam',
  intent: 'exam_lookup',
  exam: swe4206Exam,
  reply: 'Here are the examination details for SWE4206.',
}

export const studyTipsResponse: ChatResponse = {
  type: 'study_tips',
  intent: 'study_tips',
  exam: swe4206Exam,
  tips: {
    preparation: [
      'Review distributed Git workflows from your course notes.',
      'Summarise the obligations of common open-source licences.',
      'Explain the main community governance models to a study partner.',
      'Trace a continuous integration pipeline from commit to deployment.',
    ],
    revision: [
      'Compare two open-source licences in a short table.',
      'Walk through a merge-conflict scenario step by step.',
      'Test your recall of contribution models without your notes.',
    ],
  },
  note: GUIDANCE_NOTE,
  reply: 'Here are study tips for SWE4206.',
}

export const studyPlanResponse: ChatResponse = {
  type: 'study_plan',
  intent: 'study_plan',
  exam: swe4206Exam,
  plan: {
    daysRemaining: 5,
    days: [
      {
        day: 1,
        date: '2027-01-10',
        title: 'Learn',
        topics: ['Version control & distributed Git workflows'],
        activities: ['Review the core Git commands and branching model.'],
      },
      {
        day: 2,
        date: '2027-01-11',
        title: 'Learn',
        topics: ['Open-source licensing & compliance'],
        activities: ['Summarise permissive and copyleft licence obligations.'],
      },
      {
        day: 3,
        date: '2027-01-12',
        title: 'Practise',
        topics: [
          'Community governance & contribution models',
          'Continuous integration & issue triage',
        ],
        activities: [
          'Compare two governance models in a short table.',
          'Trace a sample issue from report to merge.',
        ],
      },
      {
        day: 4,
        date: '2027-01-13',
        title: 'Recall',
        topics: ['Version control & distributed Git workflows'],
        activities: ['Explain a pull-request workflow without notes.'],
      },
      {
        day: 5,
        date: '2027-01-14',
        title: 'Final review',
        topics: [
          'Version control & distributed Git workflows',
          'Open-source licensing & compliance',
          'Community governance & contribution models',
          'Continuous integration & issue triage',
        ],
        activities: [
          'Go over your notes on every topic and revisit your weak spots.',
          'Rest well before the exam.',
        ],
      },
    ],
  },
  note: GUIDANCE_NOTE,
  reply: 'Here is a 5-day study plan for SWE4206.',
}

export const examPassedResponse: ChatResponse = {
  type: 'exam_passed',
  intent: 'study_plan',
  exam: swe4206Exam,
  reply:
    "The SWE4206 exam date (15 January 2027) has passed, so I can't make a study plan for it.",
}

export const examTodayResponse: ChatResponse = {
  type: 'exam_today',
  intent: 'study_plan',
  exam: swe4206Exam,
  reply:
    'The SWE4206 exam is today, so there are no days left to plan. Good luck!',
}

export const chatResponseFixtures = {
  help: helpResponse,
  courseNeeded: courseNeededResponse,
  courseNotFound: courseNotFoundResponse,
  exam: examResponse,
  studyTips: studyTipsResponse,
  studyPlan: studyPlanResponse,
  examPassed: examPassedResponse,
  examToday: examTodayResponse,
} satisfies Record<string, ChatResponse>
