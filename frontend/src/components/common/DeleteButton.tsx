import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useApiAction } from '../../hooks/useApiAction'
import type { ResourceName } from '../../types'
import { Button } from '../ui/Button'
import { ConfirmDialog } from './ConfirmDialog'

interface DeleteButtonProps {
  resource: ResourceName
  itemName: string
  /** What will be lost. */
  description: string
  onDelete: () => Promise<void>
}

/** A delete button with its confirmation. The dialog stays open and shows the reason when deleting fails. */
export function DeleteButton({ resource, itemName, description, onDelete }: DeleteButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false)
  const { run, isRunning, error, clearError } = useApiAction(async () => {
    await onDelete()
    setIsConfirming(false)
  })

  const openConfirmation = () => {
    clearError()
    setIsConfirming(true)
  }

  return (
    <>
      <Button variant="dangerOutline" onClick={openConfirmation} aria-label={`Delete ${itemName}`}>
        <Trash2 aria-hidden className="size-4" />
        Delete
      </Button>
      <ConfirmDialog
        isOpen={isConfirming}
        title={`Delete this ${resource}?`}
        description={description}
        confirmLabel={`Delete ${resource}`}
        error={error?.message}
        isLoading={isRunning}
        onConfirm={() => void run()}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  )
}
