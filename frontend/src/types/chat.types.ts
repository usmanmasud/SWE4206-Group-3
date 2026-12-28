export const INTENTS = ['exam_lookup', 'study_tips', 'study_plan'] as const

export type Intent = (typeof INTENTS)[number]

export interface ExamRecord {
  code: string
  title: string
  date: string
  dateLabel: string
  time: string
  venue: string
  topics: string[]
}

export interface StudyTipsData {
  preparation: string[]
  revision: string[]
}

export interface StudyPlanDay {
  day: number
  date: string
  title: string
  topics: string[]
  activities: string[]
}

export interface StudyPlanData {
  daysRemaining: number
  days: StudyPlanDay[]
}

export type ChatResponse =
  | { type: 'help'; reply: string }
  | { type: 'course_needed'; intent: Intent; reply: string }
  | {
      type: 'course_not_found'
      intent: Intent
      courseCode: string
      reply: string
    }
  | { type: 'exam'; intent: 'exam_lookup'; exam: ExamRecord; reply: string }
  | {
      type: 'study_tips'
      intent: 'study_tips'
      exam: ExamRecord
      tips: StudyTipsData
      note: string
      reply: string
    }
  | {
      type: 'study_plan'
      intent: 'study_plan'
      exam: ExamRecord
      plan: StudyPlanData
      note: string
      reply: string
    }
  | { type: 'exam_passed'; intent: 'study_plan'; exam: ExamRecord; reply: string }
  | { type: 'exam_today'; intent: 'study_plan'; exam: ExamRecord; reply: string }

export interface SendChatRequest {
  message: string
  intent?: Intent
}

export interface HealthResponse {
  status: string
  model: 'ready' | 'offline'
}

export type HealthStatus = 'checking' | 'ready' | 'offline'

export interface ApiErrorBody {
  error: {
    code: string
    message: string
  }
}
