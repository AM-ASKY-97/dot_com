interface TaskProgressProps {
  completed: number
  total: number
}

export function TaskProgress({ completed, total }: TaskProgressProps) {
  const percentage = total === 0 ? 0 : (completed / total) * 100

  return (
    <>
      <p className="text-muted">{total === 0 ? 'No tasks' : `${completed} of ${total} tasks done`}</p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand" style={{ width: `${percentage}%` }} />
      </div>
    </>
  )
}
