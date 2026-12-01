// Every backend path in one place (relative to the API base URL).
export const endpoints = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
  },
  workspaces: {
    list: '/workspace/list',
    create: '/workspace/create',
    members: (workspaceId: string) => `/workspace/${workspaceId}/members/list`,
    addMember: (workspaceId: string) => `/workspace/${workspaceId}/members`,
  },
  projects: {
    list: (workspaceId: string) => `/projects/${workspaceId}/list`,
    create: '/projects/create',
    members: (projectId: string) => `/projects/${projectId}/members/list`,
    addMember: (projectId: string) => `/projects/${projectId}/members`,
  },
  statuses: {
    list: (workspaceId: string) => `/workspaces/${workspaceId}/statuses`,
    create: (workspaceId: string) => `/workspaces/${workspaceId}/statuses`,
  },
  tickets: {
    list: (projectId: string) => `/projects/${projectId}/tickets/list`,
    create: '/tickets/create',
    update: (ticketId: string) => `/tickets/${ticketId}/update`,
  },
  attachments: {
    get: (ticketId: string) => `/tickets/${ticketId}/attachments`,
    upload: (ticketId: string) => `/tickets/${ticketId}/attachments`,
    remove: (ticketId: string) => `/tickets/${ticketId}/attachments`,
  },
  comments: {
    list: (ticketId: string) => `/tickets/${ticketId}/comments/list`,
    create: (ticketId: string) => `/tickets/${ticketId}/comments/create`,
    update: (commentId: string) => `/comments/${commentId}/update`,
    remove: (commentId: string) => `/comments/${commentId}`,
  },
} as const
