import { useCallback, useMemo } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Pagination } from '../../components/common/Pagination'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import type { Task } from '../../types'
import type { PaginatedResponse } from '../../types/api'
import { classNames } from '../../utils/classNames'
import { readFilters, toSearchParams } from './filters'
import { TaskFilterBar } from './TaskFilterBar'
import { TaskList } from './TaskList'
import type { TaskFilters } from './types'

interface TaskBrowserProps {
  /** Must stay the same between renders, like the request of useApiQuery. */
  fetchTasks: (filters: TaskFilters, signal: AbortSignal) => Promise<PaginatedResponse<Task>>
  showProject?: boolean
  emptyTitle: string
  emptyDescription?: string
}

/** A task list with filters, search and pages, all kept in the URL. Used for a project and for My Tasks. */
export function TaskBrowser({ fetchTasks, showProject, emptyTitle, emptyDescription }: TaskBrowserProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => readFilters(searchParams), [searchParams])
  const request = useCallback((signal: AbortSignal) => fetchTasks(filters, signal), [fetchTasks, filters])
  const { data, error, isLoading, reload } = useApiQuery(request)

  const hasFilters = Boolean(filters.status ?? filters.priority ?? filters.search)
  const applyFilters = (next: TaskFilters) =>
    setSearchParams(toSearchParams(next), { replace: true, preventScrollReset: true })

  if (data && !isLoading && filters.page > data.meta.last_page) {
    return <Navigate to={`?${toSearchParams({ ...filters, page: data.meta.last_page })}`} replace />
  }

  return (
    <div className="flex flex-col gap-6">
      <TaskFilterBar filters={filters} onChange={applyFilters} />
      {error && <ErrorMessage message={error.message} onRetry={reload} />}
      {!data && isLoading && <Spinner label="Loading tasks…" />}
      {data && (
        <div aria-busy={isLoading} className={classNames('flex flex-col gap-6', isLoading && 'opacity-60')}>
          {data.data.length > 0 ? (
            <TaskList tasks={data.data} showProject={showProject} />
          ) : (
            <EmptyState
              title={hasFilters ? 'No tasks match these filters' : emptyTitle}
              description={hasFilters ? undefined : emptyDescription}
              action={
                hasFilters && (
                  <Button variant="secondary" onClick={() => applyFilters({ page: 1 })}>
                    Clear filters
                  </Button>
                )
              }
            />
          )}
          <Pagination
            page={filters.page}
            lastPage={data.meta.last_page}
            onPageChange={(next) => setSearchParams(toSearchParams({ ...filters, page: next }))}
          />
        </div>
      )}
    </div>
  )
}
