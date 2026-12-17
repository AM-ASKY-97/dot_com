import { Circle, CircleCheck, CircleDashed } from 'lucide-react'
import type { TaskStatus } from '../../types'
import { STATUS_LABELS } from './labels'

const ICONS = { todo: Circle, in_progress: CircleDashed, done: CircleCheck }

export function TaskStatusLabel({ status }: { status: TaskStatus }) {
  const Icon = ICONS[status]

  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      <Icon aria-hidden className="size-4 shrink-0 text-brand" />
      {STATUS_LABELS[status]}
    </span>
  )
}
