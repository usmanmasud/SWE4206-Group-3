import type { ChatResponse, ExamRecord } from '@/types/chat.types'

export const SWE4206_EXAM: ExamRecord = {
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

export const CSC301_EXAM: ExamRecord = {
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

export const HELP_RESPONSE: Extract<ChatResponse, { type: 'help' }> = {
  type: 'help',
  reply:
    'Ask me for exam dates, study tips, or a day-by-day revision plan using a course code like SWE4206.',
}

export const COURSE_NEEDED_RESPONSE: Extract<
  ChatResponse,
  { type: 'course_needed' }
> = {
  type: 'course_needed',
  intent: 'exam_lookup',
  reply: 'Which course would you like to look up? Please provide the course code.',
}

export const COURSE_NOT_FOUND_RESPONSE: Extract<
  ChatResponse,
  { type: 'course_not_found' }
> = {
  type: 'course_not_found',
  intent: 'exam_lookup',
  courseCode: 'ZZZ9999',
  reply: 'No examination record was found for ZZZ9999 in the supplied timetable.',
}

export const EXAM_SWE4206_RESPONSE: Extract<ChatResponse, { type: 'exam' }> = {
  type: 'exam',
  intent: 'exam_lookup',
  exam: SWE4206_EXAM,
  reply: 'Here are the examination details for SWE4206.',
}

export const EXAM_CSC301_RESPONSE: Extract<ChatResponse, { type: 'exam' }> = {
  type: 'exam',
  intent: 'exam_lookup',
  exam: CSC301_EXAM,
  reply: 'Here are the examination details for CSC301.',
}

export const STUDY_TIPS_RESPONSE: Extract<
  ChatResponse,
  { type: 'study_tips' }
> = {
  type: 'study_tips',
  intent: 'study_tips',
  exam: SWE4206_EXAM,
  tips: {
    preparation: [
      'Review lecture notes for each syllabus topic.',
      'Summarize open-source licensing obligations.',
      'Trace Git branching and pull-request workflows.',
      'Practice answering scenario-based questions.',
    ],
    revision: [
      'Build a quick-reference sheet comparing common licenses.',
      'Explain CI triage steps aloud without notes.',
      'Test recall using past tutorial prompts.',
    ],
  },
  note: 'These suggestions are general study guidance based on the supplied course topics.',
  reply: 'Here are some study tips for SWE4206.',
}

export const STUDY_PLAN_RESPONSE: Extract<
  ChatResponse,
  { type: 'study_plan' }
> = {
  type: 'study_plan',
  intent: 'study_plan',
  exam: CSC301_EXAM,
  plan: {
    daysRemaining: 4,
    days: [
      {
        day: 1,
        date: '2027-01-08',
        title: 'Learn',
        topics: [
          'Asymptotic notation & recurrences',
          'Trees, heaps & graph traversal',
        ],
        activities: [
          'Review Big-O bounds and Master Theorem examples.',
          'Draw BFS and DFS traversal trees.',
        ],
      },
      {
        day: 2,
        date: '2027-01-09',
        title: 'Practise',
        topics: ['Dynamic programming & greedy algorithms'],
        activities: ['Solve three knapsack and interval scheduling problems.'],
      },
      {
        day: 3,
        date: '2027-01-10',
        title: 'Recall',
        topics: ['Trees, heaps & graph traversal'],
        activities: ['Write heap insertion and deletion steps from memory.'],
      },
      {
        day: 4,
        date: '2027-01-11',
        title: 'Final review',
        topics: [
          'Asymptotic notation & recurrences',
          'Dynamic programming & greedy algorithms',
        ],
        activities: ['Complete a short timed recap and check weak areas.'],
      },
    ],
  },
  note: 'Adjust the daily pacing to match your own timetable.',
  reply: 'Here is your 4-day revision plan for CSC301.',
}

export const EXAM_PASSED_RESPONSE: Extract<
  ChatResponse,
  { type: 'exam_passed' }
> = {
  type: 'exam_passed',
  intent: 'study_plan',
  exam: SWE4206_EXAM,
  reply: 'The examination date for SWE4206 has already passed.',
}

export const EXAM_TODAY_RESPONSE: Extract<
  ChatResponse,
  { type: 'exam_today' }
> = {
  type: 'exam_today',
  intent: 'study_plan',
  exam: CSC301_EXAM,
  reply: 'Your CSC301 examination is scheduled for today.',
}
