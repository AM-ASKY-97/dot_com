import { createBrowserRouter } from 'react-router'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { CreateProjectPage } from '../features/projects/CreateProjectPage'
import { EditProjectPage } from '../features/projects/EditProjectPage'
import { ProjectDetailsPage } from '../features/projects/ProjectDetailsPage'
import { ProjectsPage } from '../features/projects/ProjectsPage'
import { EditTagPage } from '../features/tags/EditTagPage'
import { TagsPage } from '../features/tags/TagsPage'
import { CreateTaskPage } from '../features/tasks/CreateTaskPage'
import { EditTaskPage } from '../features/tasks/EditTaskPage'
import { MyTasksPage } from '../features/tasks/MyTasksPage'
import { TaskDetailsPage } from '../features/tasks/TaskDetailsPage'
import { AppLayout } from '../layouts/AppLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { CrashPage } from './CrashPage'
import { GuestRoute, ProtectedRoute } from './guards'
import { NotFoundPage } from './NotFoundPage'

export const router = createBrowserRouter([
  {
    errorElement: <CrashPage />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/login', element: <LoginPage /> },
              { path: '/register', element: <RegisterPage /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: '/', element: <DashboardPage /> },
              { path: '/projects', element: <ProjectsPage /> },
              { path: '/projects/new', element: <CreateProjectPage /> },
              { path: '/projects/:projectId', element: <ProjectDetailsPage /> },
              { path: '/projects/:projectId/edit', element: <EditProjectPage /> },
              { path: '/projects/:projectId/tasks/new', element: <CreateTaskPage /> },
              { path: '/projects/:projectId/tasks/:taskId', element: <TaskDetailsPage /> },
              { path: '/projects/:projectId/tasks/:taskId/edit', element: <EditTaskPage /> },
              { path: '/my-tasks', element: <MyTasksPage /> },
              { path: '/tags', element: <TagsPage /> },
              { path: '/tags/:tagId/edit', element: <EditTagPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
])
