import { Circle, CircleCheck, CircleDashed } from 'lucide-react'
import { Outlet } from 'react-router'

const SAMPLE_TASKS = [
  { icon: CircleCheck, title: 'Renew the trade licence', assignee: 'Mariam', status: 'Done' },
  { icon: CircleDashed, title: 'Plan the Ramadan working hours', assignee: 'Omar', status: 'In progress' },
  { icon: CircleDashed, title: 'Move the Sharjah office phones', assignee: 'Priya', status: 'In progress' },
  { icon: Circle, title: 'Order new staff ID cards', assignee: 'Hassan', status: 'To do' },
]

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <p className="font-semibold text-brand">Task Manager</p>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <Outlet />
        </div>
      </main>

      <aside className="hidden flex-col justify-center gap-10 bg-brand px-14 text-white lg:flex">
        <p className="max-w-md text-3xl leading-snug font-semibold text-balance">
          See who is doing what, and what still needs doing.
        </p>
        <ul aria-hidden className="max-w-lg divide-y divide-line rounded-xl bg-surface px-6 text-ink">
          {SAMPLE_TASKS.map(({ icon: Icon, title, assignee, status }) => (
            <li key={title} className="flex items-center gap-4 py-4">
              <Icon className="size-5 shrink-0 text-brand" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted">{assignee}</p>
              </div>
              <span className="shrink-0 text-sm text-muted">{status}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
