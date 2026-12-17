import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toApiError } from '../../services/apiError'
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
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string>()

  const openConfirmation = () => {
    setError(undefined)
    setIsConfirming(true)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    setError(undefined)

    try {
      await onDelete()
      setIsConfirming(false)
    } catch (caught) {
      setError(toApiError(caught).message)
    } finally {
      setIsDeleting(false)
    }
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
        error={error}
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  )
}
