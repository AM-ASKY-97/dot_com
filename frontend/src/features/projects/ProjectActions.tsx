import { Pencil } from 'lucide-react'
import { DeleteButton } from '../../components/common/DeleteButton'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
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

  if (user?.id !== project.user_id) {
    return null
  }

  const handleDelete = async () => {
    await deleteProject(project.id)
    notify('Project deleted.')
    onDeleted()
  }

  return (
    <div className="flex shrink-0 gap-2">
      <ButtonLink to={`/projects/${project.id}/edit`} variant="secondary" aria-label={`Edit ${project.name}`}>
        <Pencil aria-hidden className="size-4" />
        Edit
      </ButtonLink>
      <DeleteButton
        resource="project"
        itemName={project.name}
        description={`“${project.name}” and all of its tasks will be deleted. This cannot be undone.`}
        onDelete={handleDelete}
      />
    </div>
  )
}
