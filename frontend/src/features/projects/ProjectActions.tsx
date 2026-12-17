import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Button } from '../../components/ui/Button'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
import { toApiError } from '../../services/apiError'
import type { Project } from '../../types'
import { deleteProject } from './projectsApi'

interface ProjectActionsProps {
  project: Project
  onDeleted: () => void
}

/** Edit and delete, shown only to the owner. The API checks ownership again. */
export function ProjectActions({ project, onDeleted }: ProjectActionsProps) {
  const { user } = useAuth()
  const notify = useNotify()
  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string>()

  if (user?.id !== project.user_id) {
    return null
  }

  const openConfirmation = () => {
    setError(undefined)
    setIsConfirming(true)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    setError(undefined)

    try {
      await deleteProject(project.id)
      setIsConfirming(false)
      notify('Project deleted.')
      onDeleted()
    } catch (caught) {
      setError(toApiError(caught).message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex shrink-0 gap-2">
      <ButtonLink to={`/projects/${project.id}/edit`} variant="secondary" aria-label={`Edit ${project.name}`}>
        <Pencil aria-hidden className="size-4" />
        Edit
      </ButtonLink>
      <Button variant="dangerOutline" onClick={openConfirmation} aria-label={`Delete ${project.name}`}>
        <Trash2 aria-hidden className="size-4" />
        Delete
      </Button>
      <ConfirmDialog
        isOpen={isConfirming}
        title="Delete this project?"
        description={`“${project.name}” and all of its tasks will be deleted. This cannot be undone.`}
        confirmLabel="Delete project"
        error={error}
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setIsConfirming(false)}
      />
    </div>
  )
}
