import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useNotify } from '../../hooks/useNotify'
import type { Project } from '../../types'
import { ProjectForm } from './ProjectForm'
import { ProjectLoadError } from './ProjectLoadError'
import { fetchProject, updateProject } from './projectsApi'
import type { ProjectFormValues } from './types'

export function EditProjectPage() {
  const { projectId = '' } = useParams()
  const request = useCallback((signal: AbortSignal) => fetchProject(projectId, { signal }), [projectId])
  const { data: project, error, isLoading, reload } = useApiQuery(request)

  return (
    <>
      <title>Edit project | Task Manager</title>
      <h1 className="mb-8 text-2xl font-semibold">Edit project</h1>
      {error && <ProjectLoadError error={error} onRetry={reload} />}
      {isLoading && <Spinner label="Loading project…" />}
      {project && !isLoading && <EditForm project={project} />}
    </>
  )
}

function EditForm({ project }: { project: Project }) {
  const navigate = useNavigate()
  const notify = useNotify()
  const detailsPath = `/projects/${project.id}`

  const initialValues: ProjectFormValues = {
    name: project.name,
    description: project.description ?? '',
    deadline: project.deadline ?? '',
  }

  const handleSubmit = async ({ deadline, ...values }: ProjectFormValues) => {
    // The API rejects past deadlines, so an overdue project could not be saved if its old one were sent.
    const hasNewDeadline = deadline !== initialValues.deadline

    await updateProject(project.id, hasNewDeadline ? { ...values, deadline } : values)
    notify('Project updated.')
    void navigate(detailsPath, { replace: true })
  }

  return (
    <ProjectForm
      initialValues={initialValues}
      submitLabel="Save changes"
      cancelTo={detailsPath}
      onSubmit={handleSubmit}
    />
  )
}
