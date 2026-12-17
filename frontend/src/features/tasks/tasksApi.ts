import { apiClient } from '../../services/apiClient'
import type { Tag, Task, TaskStatus } from '../../types'
import type { ApiResponse, PaginatedResponse } from '../../types/api'
import type { TaskFilters, TaskFormOptions, TaskFormValues, UserSummary } from './types'

const tasksUrl = (projectId: string | number) => `/projects/${encodeURIComponent(projectId)}/tasks`

const taskUrl = (projectId: string | number, taskId: string | number) =>
  `${tasksUrl(projectId)}/${encodeURIComponent(taskId)}`

export const fetchProjectTasks = async (
  projectId: string | number,
  filters: TaskFilters,
  signal?: AbortSignal,
): Promise<PaginatedResponse<Task>> => {
  const { data } = await apiClient.get<PaginatedResponse<Task>>(tasksUrl(projectId), { params: filters, signal })

  return data
}

/** The tasks assigned to the logged in user, from every project. */
export const fetchMyTasks = async (
  filters: TaskFilters,
  signal?: AbortSignal,
): Promise<PaginatedResponse<Task>> => {
  const { data } = await apiClient.get<PaginatedResponse<Task>>('/my-tasks', { params: filters, signal })

  return data
}

export const fetchTask = async (projectId: string, taskId: string, signal?: AbortSignal): Promise<Task> => {
  const { data } = await apiClient.get<ApiResponse<Task>>(taskUrl(projectId, taskId), { signal })

  return data.data
}

export const createTask = async (projectId: number, values: TaskFormValues): Promise<Task> => {
  const { data } = await apiClient.post<ApiResponse<Task>>(tasksUrl(projectId), values)

  return data.data
}

export const updateTask = async (task: Task, values: TaskFormValues): Promise<Task> => {
  const { data } = await apiClient.put<ApiResponse<Task>>(taskUrl(task.project_id, task.id), values)

  return data.data
}

/** The only change an assigned user may make, so it has its own endpoint. */
export const updateTaskStatus = async (taskId: number, status: TaskStatus): Promise<Task> => {
  const { data } = await apiClient.patch<ApiResponse<Task>>(`/tasks/${taskId}/status`, { status })

  return data.data
}

export const deleteTask = async (task: Task): Promise<void> => {
  await apiClient.delete(taskUrl(task.project_id, task.id))
}

/** The users and tags that can be chosen in the task form. */
export const fetchTaskFormOptions = async (signal?: AbortSignal): Promise<TaskFormOptions> => {
  const [users, tags] = await Promise.all([
    apiClient.get<ApiResponse<UserSummary[]>>('/users', { signal }),
    apiClient.get<ApiResponse<Tag[]>>('/tags', { signal }),
  ])

  return { users: users.data.data, tags: tags.data.data }
}
