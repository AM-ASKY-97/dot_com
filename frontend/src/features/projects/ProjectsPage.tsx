import { Plus } from 'lucide-react'
import { useCallback } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Pagination } from '../../components/common/Pagination'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import type { Project } from '../../types'
import { classNames } from '../../utils/classNames'
import { formatDate } from '../../utils/dates'
import { ProjectActions } from './ProjectActions'
import { fetchProjects } from './projectsApi'
import { TaskProgress } from './TaskProgress'

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1)

  const request = useCallback((signal: AbortSignal) => fetchProjects(page, signal), [page])
  const { data, error, isLoading, reload } = useApiQuery(request)

  // Happens after deleting the only project on the last page.
  if (data && !isLoading && page > data.meta.last_page) {
    return <Navigate to={`?page=${data.meta.last_page}`} replace />
  }

  return (
    <>
      <title>Projects | Task Manager</title>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <ButtonLink to="/projects/new">
          <Plus aria-hidden className="size-4" />
          New project
        </ButtonLink>
      </div>

      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {!data && isLoading && <Spinner label="Loading projects…" />}
      {data?.meta.total === 0 && (
        <EmptyState title="No projects yet" description="Create a project to start planning its tasks." />
      )}
      {data && data.data.length > 0 && (
        <div aria-busy={isLoading} className={classNames('flex flex-col gap-6', isLoading && 'opacity-60')}>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {data.data.map((project) => (
              <ProjectRow key={project.id} project={project} onDeleted={reload} />
            ))}
          </ul>
          <Pagination
            page={page}
            lastPage={data.meta.last_page}
            onPageChange={(next) => setSearchParams({ page: String(next) })}
          />
        </div>
      )}
    </>
  )
}

function ProjectRow({ project, onDeleted }: { project: Project; onDeleted: () => void }) {
  return (
    <li className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-center md:gap-8">
      <div className="min-w-0">
        <h2 className="font-medium wrap-break-word">
          <Link to={`/projects/${project.id}`} className="rounded-sm text-brand hover:underline">
            {project.name}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-2 text-sm wrap-break-word text-muted">
          {project.description ?? 'No description'}
        </p>
      </div>
      <div className="text-sm">
        <p className="mb-2">{project.deadline ? `Due ${formatDate(project.deadline)}` : 'No deadline'}</p>
        <TaskProgress completed={project.completed_tasks_count ?? 0} total={project.tasks_count ?? 0} />
      </div>
      <ProjectActions project={project} onDeleted={onDeleted} />
    </li>
  )
}
