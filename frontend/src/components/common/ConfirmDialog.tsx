import { useEffect, useId, useRef } from 'react'
import { Button } from '../ui/Button'
import { ErrorMessage } from './ErrorMessage'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  description: string
  /** Names the action, such as "Delete project". */
  confirmLabel: string
  isLoading?: boolean
  /** Why the action failed. The dialog stays open so the user can try again. */
  error?: string
  onConfirm: () => void
  onCancel: () => void
}

/** Uses the native dialog element, which keeps focus inside and closes on Escape. */
export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  isLoading = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (isOpen) {
      dialog?.showModal()
    }

    return () => dialog?.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        // The parent decides when to close, so Escape cannot interrupt a running request.
        event.preventDefault()
        if (!isLoading) {
          onCancel()
        }
      }}
      onClose={() => {
        // Browsers close the dialog on a second Escape even when its cancel event was prevented.
        if (isOpen) {
          dialogRef.current?.showModal()
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-surface p-6 text-ink shadow-xl backdrop:bg-ink/50"
    >
      <h2 id={`${id}-title`} className="text-lg font-semibold">
        {title}
      </h2>
      <p id={`${id}-description`} className="mt-2 text-sm wrap-break-word text-muted">
        {description}
      </p>
      {error && (
        <div className="mt-4">
          <ErrorMessage message={error} />
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} isLoading={isLoading}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
