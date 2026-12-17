import { createBrowserRouter } from 'react-router'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { AppLayout } from '../layouts/AppLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { ComingSoonPage } from './ComingSoonPage'
import { GuestRoute, ProtectedRoute } from './guards'
import { NotFoundPage } from './NotFoundPage'

export const router = createBrowserRouter([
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
          { path: '/projects', element: <ComingSoonPage title="Projects" /> },
          { path: '/my-tasks', element: <ComingSoonPage title="My Tasks" /> },
          { path: '/tags', element: <ComingSoonPage title="Tags" /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
