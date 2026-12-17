import { classNames } from '../../utils/classNames'

const VARIANTS = {
  primary: 'bg-brand text-white not-disabled:hover:bg-brand-dark',
  secondary: 'border border-line bg-surface text-ink not-disabled:hover:bg-canvas',
  danger: 'bg-danger text-white not-disabled:hover:bg-danger-dark',
  /** Opens a delete confirmation. The confirmation itself uses "danger". */
  dangerOutline: 'border border-line bg-surface text-danger not-disabled:hover:bg-danger/5',
}

export type ButtonVariant = keyof typeof VARIANTS

/** The look shared by Button and ButtonLink. */
export const buttonStyles = (variant: ButtonVariant, className?: string): string =>
  classNames(
    'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-60',
    VARIANTS[variant],
    className,
  )
