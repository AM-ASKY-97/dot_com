import { fetchMyTasks } from './tasksApi'
import { TaskBrowser } from './TaskBrowser'

export function MyTasksPage() {
  return (
    <>
      <title>My Tasks | Task Manager</title>
      <h1 className="text-2xl font-semibold">My Tasks</h1>
      <p className="mt-1 mb-8 text-muted">Tasks assigned to you, from every project.</p>
      <TaskBrowser
        fetchTasks={fetchMyTasks}
        showProject
        emptyTitle="No tasks are assigned to you"
        emptyDescription="Tasks appear here when a project owner assigns them to you."
      />
    </>
  )
}
