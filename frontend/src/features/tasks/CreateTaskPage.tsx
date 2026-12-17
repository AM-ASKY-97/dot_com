import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { BackLink } from '../../components/common/BackLink'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useNotify } from '../../hooks/useNotify'
import { ProjectLoadError } from '../projects/ProjectLoadError'
import { fetchProject } from '../projects/projectsApi'
import { TaskForm } from './TaskForm'
import { createTask } from './tasksApi'
import type { TaskFormValues } from './types'

const EMPTY_TASK: TaskFormValues = {
  title: '',
  description: '',
  assigned_to: '',
  status: 'todo',
  priority: 'medium',
  due_date: '',
  tags: [],
}

/** Loading the project first means that only its owner gets to see the form. */
export function CreateTaskPage() {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const request = useCallback((signal: AbortSignal) => fetchProject(projectId, signal), [projectId])
  const { data: project, error, isLoading, reload } = useApiQuery(request)

  const handleSubmit = async (values: TaskFormValues) => {
    const task = await createTask(Number(projectId), values)

    notify('Task created.')
    void navigate(`/projects/${projectId}/tasks/${task.id}`, { replace: true })
  }

  return (
    <>
      <title>New task | Task Manager</title>
      {project && <BackLink to={`/projects/${project.id}`}>{project.name}</BackLink>}
      <h1 className="mb-8 text-2xl font-semibold">New task</h1>
      {error && <ProjectLoadError error={error} onRetry={reload} />}
      {isLoading && <Spinner label="Loading project…" />}
      {project && !isLoading && (
        <TaskForm
          initialValues={EMPTY_TASK}
          submitLabel="Create task"
          cancelTo={`/projects/${project.id}`}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}
