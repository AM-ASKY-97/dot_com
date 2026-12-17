import type { LucideIcon } from 'lucide-react'
import { classNames } from '../../utils/classNames'

const TONES = {
  neutral: 'bg-line/50 text-ink',
  brand: 'bg-brand/10 text-brand-dark',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger-dark',
  outline: 'border border-line text-ink',
}

interface BadgeProps {
  tone?: keyof typeof TONES
  icon?: LucideIcon
  children: string
}

export function Badge({ tone = 'neutral', icon: Icon, children }: BadgeProps) {
  return (
    <span
      className={classNames(
        'inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-md px-2 text-sm whitespace-nowrap',
        TONES[tone],
      )}
    >
      {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
      <span className="truncate">{children}</span>
    </span>
  )
}
