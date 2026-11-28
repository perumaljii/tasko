// Route builders, so components never hand-assemble URLs.
export const paths = {
  login: '/login',
  signup: '/signup',
  workspaces: '/workspaces',
  workspace: (workspaceId: string) => `/workspaces/${workspaceId}`,
  project: (workspaceId: string, projectId: string) =>
    `/workspaces/${workspaceId}/projects/${projectId}`,
  ticket: (workspaceId: string, projectId: string, ticketId: string) =>
    `/workspaces/${workspaceId}/projects/${projectId}/tickets/${ticketId}`,
} as const
