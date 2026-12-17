import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Pagination as PaginationMeta } from '../../types/api'
import { Button } from '../ui/Button'

interface PaginationProps {
  meta: PaginationMeta
  onPageChange: (page: number) => void
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const { current_page: page, last_page: lastPage } = meta

  if (lastPage === 1) {
    return null
  }

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
      <Button variant="secondary" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft aria-hidden className="size-4" />
        Previous
      </Button>
      <p aria-live="polite" className="text-sm text-muted">
        Page {page} of {lastPage}
      </p>
      <Button variant="secondary" disabled={page === lastPage} onClick={() => onPageChange(page + 1)}>
        Next
        <ChevronRight aria-hidden className="size-4" />
      </Button>
    </nav>
  )
}
