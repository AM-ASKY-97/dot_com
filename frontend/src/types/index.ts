export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

/** What users can open, edit and delete. */
export type ResourceName = 'project' | 'task' | 'tag'

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  created_at: string
}

export interface Tag {
  id: number
  name: string
}

/** Dates without a time, such as deadline, are "YYYY-MM-DD". Optional fields are only sent by some endpoints. */
export interface Project {
  id: number
  user_id: number
  name: string
  description: string | null
  deadline: string | null
  created_at: string
  updated_at: string
  owner?: User
  tasks?: Task[]
  tasks_count?: number
  completed_tasks_count?: number
}

export interface Task {
  id: number
  project_id: number
  assigned_to: number | null
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  created_at: string
  updated_at: string
  project?: Project
  assignee?: User | null
  tags?: Tag[]
}
