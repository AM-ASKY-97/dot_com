import { Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './labels'
import { readFilters } from './filters'
import type { TaskFilters } from './types'

interface TaskFilterBarProps {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
}

/** Every change goes back to the first page, because the old page may no longer exist. */
export function TaskFilterBar({ filters, onChange }: TaskFilterBarProps) {
  const [search, setSearch] = useState(filters.search ?? '')
  const [appliedSearch, setAppliedSearch] = useState(filters.search)

  // Keeps the text box correct when the URL changes in another way, such as "Clear filters".
  if (filters.search !== appliedSearch) {
    setAppliedSearch(filters.search)
    setSearch(filters.search ?? '')
  }

  // Runs the chosen values through the same checks as values from the URL.
  const changeFilter = (name: 'status' | 'priority', value: string) =>
    onChange({ ...filters, page: 1, [name]: readFilters(new URLSearchParams({ [name]: value }))[name] })

  return (
    <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_11rem_11rem]">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          onChange({ ...filters, page: 1, search: search.trim() || undefined })
        }}
        className="flex items-end gap-2 sm:col-span-2 lg:col-span-1"
      >
        <div className="min-w-0 flex-1">
          <Input
            label="Search by title"
            type="search"
            maxLength={255}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search aria-hidden className="size-4" />
          Search
        </Button>
      </form>
      <Select
        label="Status"
        placeholder="All statuses"
        options={STATUS_OPTIONS}
        value={filters.status ?? ''}
        onChange={(event) => changeFilter('status', event.target.value)}
      />
      <Select
        label="Priority"
        placeholder="All priorities"
        options={PRIORITY_OPTIONS}
        value={filters.priority ?? ''}
        onChange={(event) => changeFilter('priority', event.target.value)}
      />
    </div>
  )
}
