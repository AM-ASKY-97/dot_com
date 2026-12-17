import { ArrowLeft } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { EmptyState } from '../../components/common/EmptyState'
import { Select } from '../../components/ui/Select'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import { TASK_STATUSES, type Project } from '../../types'
import { classNames } from '../../utils/classNames'
import { formatDate } from '../../utils/dates'
import { STATUS_LABELS } from '../tasks/labels'
import { TaskList } from '../tasks/TaskList'
import { ProjectActions } from './ProjectActions'
import { ProjectLoadError } from './ProjectLoadError'
import { fetchProject } from './projectsApi'

const STATUS_OPTIONS = TASK_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] }))

export function ProjectDetailsPage() {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const status = TASK_STATUSES.find((value) => value === searchParams.get('status'))

  const request = useCallback(
    (signal: AbortSignal) => fetchProject(projectId, { status, signal }),
    [projectId, status],
  )
  const { data: project, error, isLoading, reload } = useApiQuery(request)

  const handleStatusChange = (value: string) =>
    setSearchParams(value ? { status: value } : {}, { replace: true, preventScrollReset: true })

  return (
    <>
      <title>{`${project?.name ?? 'Project'} | Task Manager`}</title>
      <Link
        to="/projects"
        className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-brand hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All projects
      </Link>

      {error && <ProjectLoadError error={error} onRetry={reload} />}
      {!project && isLoading && <Spinner label="Loading project…" />}
      {project && (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <h1 className="min-w-0 text-2xl font-semibold wrap-break-word">{project.name}</h1>
            <ProjectActions project={project} onDeleted={() => void navigate('/projects', { replace: true })} />
          </div>
          <p className="mt-3 max-w-prose wrap-break-word whitespace-pre-line text-muted">
            {project.description ?? 'No description'}
          </p>
          <ProjectFacts project={project} />

          <section aria-labelledby="tasks-heading" className="mt-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <h2 id="tasks-heading" className="text-lg font-semibold">
                Tasks
              </h2>
              <div className="w-full sm:w-48">
                <Select
                  label="Status"
                  placeholder="All statuses"
                  options={STATUS_OPTIONS}
                  value={status ?? ''}
                  onChange={(event) => handleStatusChange(event.target.value)}
                />
              </div>
            </div>
            <div aria-busy={isLoading} className={classNames(isLoading && 'opacity-60')}>
              {project.tasks && project.tasks.length > 0 ? (
                <TaskList tasks={project.tasks} />
              ) : (
                <EmptyState
                  title={project.tasks_count === 0 ? 'This project has no tasks yet' : 'No tasks with this status'}
                />
              )}
            </div>
          </section>
        </>
      )}
    </>
  )
}

function ProjectFacts({ project }: { project: Project }) {
  const facts = [
    { label: 'Deadline', value: project.deadline ? formatDate(project.deadline) : 'None' },
    { label: 'Total tasks', value: project.tasks_count },
    { label: 'Completed tasks', value: project.completed_tasks_count },
  ]

  return (
    <dl className="mt-6 grid gap-5 rounded-xl border border-line bg-surface p-5 sm:grid-cols-3">
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
