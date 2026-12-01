// Types mirror the Pydantic schemas in backend/app/schemas.
// UUIDs, datetimes and dates are serialized as strings.

export type Uuid = string
/** ISO 8601 datetime, e.g. 2026-10-20T09:15:00Z */
export type IsoDateTime = string
/** ISO 8601 calendar date, e.g. 2026-10-20 */
export type IsoDate = string

// ---- Auth ----------------------------------------------------------------

export interface User {
  id: Uuid
  email: string
  first_name: string
  last_name: string
  is_active: boolean
  created_at: IsoDateTime
}

export interface RegisterRequest {
  email: string
  password: string
  first_name: string
  last_name: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  /** Token lifetime in seconds. */
  expires_in: number
  user: User
}

// ---- Workspaces ------------------------------------------------------------

export type WorkspaceRole = 'Admin' | 'Member' | 'Viewer'

export interface Workspace {
  id: Uuid
  name: string
  created_by: Uuid
  created_at: IsoDateTime
}

export interface WorkspaceCreateRequest {
  name: string
}

export const WORKSPACE_ROLES = ['Admin', 'Member', 'Viewer'] as const

export interface WorkspaceMemberCreateRequest {
  user_id: Uuid
  role: WorkspaceRole
}

/** Returned when a member is added; the list endpoint provides names and role. */
export interface WorkspaceMembership {
  id: Uuid
  workspace_id: Uuid
  user_id: Uuid
  role_id: Uuid
  joined_at: IsoDateTime
}

export interface WorkspaceMember {
  id: Uuid
  workspace_id: Uuid
  user_id: Uuid
  first_name: string
  last_name: string
  email: string
  role: string
  joined_at: IsoDateTime
}

// ---- Projects --------------------------------------------------------------

export interface Project {
  id: Uuid
  workspace_id: Uuid
  name: string
  description: string | null
  project_key: string
  created_by: Uuid
  created_at: IsoDateTime
  updated_at: IsoDateTime
}

export interface ProjectCreateRequest {
  workspace_id: Uuid
  name: string
  description: string | null
  project_key: string
}

/** Returned when a member is added; the list endpoint provides names. */
export interface ProjectMembership {
  id: Uuid
  project_id: Uuid
  user_id: Uuid
  added_at: IsoDateTime
}

export interface ProjectMember {
  id: Uuid
  project_id: Uuid
  user_id: Uuid
  first_name: string
  last_name: string
  email: string
  added_at: IsoDateTime
}

// ---- Tickets ---------------------------------------------------------------

export const TICKET_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const
export type TicketPriority = (typeof TICKET_PRIORITIES)[number]

export interface Ticket {
  id: Uuid
  project_id: Uuid
  status_id: Uuid
  reporter_id: Uuid
  assignee_id: Uuid | null
  title: string
  description: string | null
  /** The response schema types this as a plain string; writes are limited to TicketPriority. */
  priority: string
  due_date: IsoDate | null
  created_at: IsoDateTime
  updated_at: IsoDateTime
}

export interface TicketCreateRequest {
  project_id: Uuid
  status_id: Uuid
  title: string
  description: string | null
  priority: TicketPriority
  assignee_id: Uuid | null
  due_date: IsoDate | null
}

/** PATCH semantics: only the keys present are changed. */
export interface TicketUpdateRequest {
  title?: string
  description?: string | null
  status_id?: Uuid
  priority?: TicketPriority
  assignee_id?: Uuid | null
  due_date?: IsoDate | null
}

// ---- Ticket statuses -------------------------------------------------------

/** Workspace-scoped; tickets reference one by id. */
export interface TicketStatus {
  id: Uuid
  workspace_id: Uuid
  name: string
  /** Free-form, upper-cased by the backend (e.g. TODO, IN_PROGRESS, DONE). */
  category: string
  position: number
}

export interface TicketStatusCreateRequest {
  name: string
  category: string
  position: number
}

// ---- Ticket attachments ----------------------------------------------------

/** A ticket has at most one attachment: an image of the issue. */
export interface TicketAttachment {
  id: Uuid
  ticket_id: Uuid
  file_name: string
  content_type: string
  created_at: IsoDateTime
  updated_at: IsoDateTime
  /** Presigned S3 URL; expires after ~15 minutes, so refetch instead of storing it. */
  url: string
}

// ---- Comments --------------------------------------------------------------

export interface Comment {
  id: Uuid
  ticket_id: Uuid
  author_id: Uuid
  body: string
  created_at: IsoDateTime
  updated_at: IsoDateTime
}
