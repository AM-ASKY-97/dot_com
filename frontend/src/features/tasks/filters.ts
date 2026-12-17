import { TASK_PRIORITIES, TASK_STATUSES } from '../../types'
import type { TaskFilters } from './types'

/** Reads the filters from the URL and ignores values that do not exist. */
export const readFilters = (params: URLSearchParams): TaskFilters => ({
  status: TASK_STATUSES.find((value) => value === params.get('status')),
  priority: TASK_PRIORITIES.find((value) => value === params.get('priority')),
  search: params.get('search')?.trim() || undefined,
  page: Math.max(1, Math.trunc(Number(params.get('page'))) || 1),
})

/** Leaves out empty filters and the first page, which keeps the URL short. */
export const toSearchParams = ({ status, priority, search, page }: TaskFilters): URLSearchParams => {
  const entries = Object.entries({ status, priority, search, page: page > 1 ? String(page) : undefined })

  return new URLSearchParams(entries.filter((entry): entry is [string, string] => Boolean(entry[1])))
}
