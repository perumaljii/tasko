import { createBrowserRouter, Navigate } from 'react-router'
import { PageLoader } from '../components/ui/Spinner'
import { ProjectLayout } from '../features/projects/ProjectLayout'
import { WorkspaceLayout } from '../features/workspaces/WorkspaceLayout'
import { WorkspacesProvider } from '../features/workspaces/WorkspacesProvider'
import { AuthLayout } from '../layouts/AuthLayout'
import { ProtectedRoute, PublicOnlyRoute } from './guards'
import { NotFoundPage, RouteErrorPage } from './NotFoundPage'
import { paths } from './paths'

// Layouts load eagerly; pages are split into their own chunks and fetched on navigation.
export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <PageLoader fullscreen />,
    children: [
      { index: true, element: <Navigate to={paths.workspaces} replace /> },

      // Public: only reachable while signed out.
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              {
                path: paths.login,
                lazy: () =>
                  import('../features/auth/LoginPage').then((module) => ({
                    Component: module.LoginPage,
                  })),
              },
              {
                path: paths.signup,
                lazy: () =>
                  import('../features/auth/SignupPage').then((module) => ({
                    Component: module.SignupPage,
                  })),
              },
            ],
          },
        ],
      },

      // Protected: workspace → project → ticket, each level resolving and providing its data.
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: paths.workspaces,
            element: <WorkspacesProvider />,
            children: [
              {
                index: true,
                lazy: () =>
                  import('../features/workspaces/WorkspacesHome').then((module) => ({
                    Component: module.WorkspacesHome,
                  })),
              },
              {
                path: ':workspaceId',
                element: <WorkspaceLayout />,
                children: [
                  {
                    index: true,
                    lazy: () =>
                      import('../features/workspaces/WorkspacePage').then((module) => ({
                        Component: module.WorkspacePage,
                      })),
                  },
                  {
                    path: 'projects/:projectId',
                    element: <ProjectLayout />,
                    children: [
                      {
                        index: true,
                        lazy: () =>
                          import('../features/projects/ProjectTicketsPage').then((module) => ({
                            Component: module.ProjectTicketsPage,
                          })),
                      },
                      {
                        path: 'tickets/:ticketId',
                        lazy: () =>
                          import('../features/tickets/TicketDetailPage').then((module) => ({
                            Component: module.TicketDetailPage,
                          })),
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
