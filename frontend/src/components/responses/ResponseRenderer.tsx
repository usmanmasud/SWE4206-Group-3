import type { ChatResponse } from '@/types/chat.types'
import { CourseNeededCard } from './CourseNeededCard'
import { CourseNotFoundCard } from './CourseNotFoundCard'
import { ExamResultCard } from './ExamResultCard'
import { ExamStatusCard } from './ExamStatusCard'
import { HelpMessage } from './HelpMessage'
import { StudyPlanCard } from './StudyPlanCard'
import { StudyTipsCard } from './StudyTipsCard'

export interface ResponseRendererProps {
  response: ChatResponse
  onInsertPrompt: (text: string) => void
}

function LeadReply({ reply }: { reply: string }) {
  return (
    <p className="whitespace-pre-wrap break-words font-body text-body-md text-light-on-surface">
      {reply}
    </p>
  )
}

export function ResponseRenderer({
  response,
  onInsertPrompt,
}: ResponseRendererProps) {
  switch (response.type) {
    case 'exam':
      return (
        <div className="flex min-w-0 flex-col gap-gutter-sm">
          <LeadReply reply={response.reply} />
          <ExamResultCard exam={response.exam} />
        </div>
      )

    case 'study_tips':
      return (
        <div className="flex min-w-0 flex-col gap-gutter-sm">
          <LeadReply reply={response.reply} />
          <StudyTipsCard
            exam={response.exam}
            tips={response.tips}
            note={response.note}
          />
        </div>
      )

    case 'study_plan':
      return (
        <div className="flex min-w-0 flex-col gap-gutter-sm">
          <LeadReply reply={response.reply} />
          <StudyPlanCard
            exam={response.exam}
            plan={response.plan}
            note={response.note}
          />
        </div>
      )

    case 'course_needed':
      return (
        <CourseNeededCard
          reply={response.reply}
          onInsertPrompt={onInsertPrompt}
        />
      )

    case 'course_not_found':
      return (
        <CourseNotFoundCard
          courseCode={response.courseCode}
          reply={response.reply}
        />
      )

    case 'exam_passed':
      return (
        <ExamStatusCard
          variant="passed"
          exam={response.exam}
          reply={response.reply}
          onInsertPrompt={onInsertPrompt}
        />
      )

    case 'exam_today':
      return (
        <ExamStatusCard
          variant="today"
          exam={response.exam}
          reply={response.reply}
          onInsertPrompt={onInsertPrompt}
        />
      )

    case 'help':
      return <HelpMessage reply={response.reply} />
  }
}
