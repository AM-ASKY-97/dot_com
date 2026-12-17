import { CircleDashed, ClipboardList, FolderKanban } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { StatCard } from '../../components/common/StatCard'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useAuth } from '../../hooks/useAuth'
import { fetchDashboardStatistics } from './dashboardApi'

export function DashboardPage() {
  const { user } = useAuth()
  const { data, error, retry } = useApiQuery(fetchDashboardStatistics)

  const isEmpty = data?.my_projects === 0 && data.assigned_tasks === 0

  return (
    <>
      <title>Dashboard | Task Manager</title>
      <h1 className="text-2xl font-semibold wrap-break-word">Welcome, {user?.name}</h1>
      <p className="mt-1 text-muted">Here is where your work stands today.</p>

      <div className="mt-8 flex flex-col gap-6">
        {error ? (
          <ErrorMessage message={error.message} onRetry={retry} />
        ) : (
          <section aria-label="Statistics" aria-busy={!data} className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={FolderKanban}
              label="My Projects"
              description="Projects you own"
              value={data?.my_projects}
              to="/projects"
            />
            <StatCard
              icon={ClipboardList}
              label="Tasks Assigned to Me"
              description="Across all projects"
              value={data?.assigned_tasks}
              to="/my-tasks"
            />
            <StatCard
              icon={CircleDashed}
              label="My Open Tasks"
              description="Not done yet"
              value={data?.my_open_tasks}
              to="/my-tasks"
            />
          </section>
        )}

        {isEmpty && (
          <EmptyState
            title="No projects or tasks yet"
            description="Projects you create and tasks assigned to you will be counted here."
            action={
              <Link to="/projects" className="rounded-sm text-sm font-medium text-brand underline">
                Go to projects
              </Link>
            }
          />
        )}
      </div>
    </>
  )
}
