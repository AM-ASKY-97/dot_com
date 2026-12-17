import { Plus } from 'lucide-react'
import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { BackLink } from '../../components/common/BackLink'
import { FactList } from '../../components/common/FactList'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useAuth } from '../../hooks/useAuth'
import type { Project } from '../../types'
import { formatDate } from '../../utils/dates'
import { fetchProjectTasks } from '../tasks/tasksApi'
import { TaskBrowser } from '../tasks/TaskBrowser'
import type { TaskFilters } from '../tasks/types'
import { ProjectActions } from './ProjectActions'
import { ProjectLoadError } from './ProjectLoadError'
import { fetchProject } from './projectsApi'

export function ProjectDetailsPage() {
  const { projectId = '' } = useParams()
  const request = useCallback((signal: AbortSignal) => fetchProject(projectId, signal), [projectId])
  const { data: project, error, isLoading, reload } = useApiQuery(request)

  return (
    <>
      <title>{`${project?.name ?? 'Project'} | Task Manager`}</title>
      <BackLink to="/projects">All projects</BackLink>
      {error && <ProjectLoadError error={error} onRetry={reload} />}
      {isLoading && <Spinner label="Loading project…" />}
      {project && !isLoading && <ProjectDetails project={project} />}
    </>
  )
}

function ProjectDetails({ project }: { project: Project }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const fetchTasks = useCallback(
    (filters: TaskFilters, signal: AbortSignal) => fetchProjectTasks(project.id, filters, signal),
    [project.id],
  )

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="min-w-0 text-2xl font-semibold wrap-break-word">{project.name}</h1>
        <ProjectActions project={project} onDeleted={() => void navigate('/projects', { replace: true })} />
      </div>
      <p className="mt-3 mb-6 max-w-prose wrap-break-word whitespace-pre-line text-muted">
        {project.description ?? 'No description'}
      </p>
      <FactList
        facts={[
          { label: 'Deadline', value: project.deadline ? formatDate(project.deadline) : 'None' },
          { label: 'Total tasks', value: project.tasks_count },
          { label: 'Completed tasks', value: project.completed_tasks_count },
        ]}
      />

      <section aria-labelledby="tasks-heading" className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 id="tasks-heading" className="text-lg font-semibold">
            Tasks
          </h2>
          {user?.id === project.user_id && (
            <ButtonLink to={`/projects/${project.id}/tasks/new`}>
              <Plus aria-hidden className="size-4" />
              New task
            </ButtonLink>
          )}
        </div>
        <TaskBrowser fetchTasks={fetchTasks} emptyTitle="This project has no tasks yet" />
      </section>
    </>
  )
}
