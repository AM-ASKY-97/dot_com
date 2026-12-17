import { ChevronDown, ChevronUp, Circle, CircleCheck, CircleDashed, Equal } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import type { TaskPriority, TaskStatus } from '../../types'
import { PRIORITY_LABELS, STATUS_LABELS } from './labels'

const STATUS_STYLES = {
  todo: { icon: Circle, tone: 'neutral' },
  in_progress: { icon: CircleDashed, tone: 'brand' },
  done: { icon: CircleCheck, tone: 'success' },
} as const

const PRIORITY_STYLES = {
  low: { icon: ChevronDown, tone: 'neutral' },
  medium: { icon: Equal, tone: 'neutral' },
  high: { icon: ChevronUp, tone: 'danger' },
} as const

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge {...STATUS_STYLES[status]}>{STATUS_LABELS[status]}</Badge>
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge {...PRIORITY_STYLES[priority]}>{`${PRIORITY_LABELS[priority]} priority`}</Badge>
}
