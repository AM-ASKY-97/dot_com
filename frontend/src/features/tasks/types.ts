import type { Tag, TaskPriority, TaskStatus, User } from '../../types'

/** An empty description, assignee or due date means there is none. */
export interface TaskFormValues {
  title: string
  description: string
  /** A user ID, as text because it comes from a select. */
  assigned_to: string
  status: TaskStatus
  priority: TaskPriority
  due_date: string
  tags: number[]
}

export interface TaskFilters {
  status?: TaskStatus
  priority?: TaskPriority
  search?: string
  page: number
}

export type UserSummary = Pick<User, 'id' | 'name' | 'email'>

export interface TaskFormOptions {
  users: UserSummary[]
  tags: Tag[]
}
