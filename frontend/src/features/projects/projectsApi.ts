import { apiClient } from '../../services/apiClient'
import type { Project, TaskStatus } from '../../types'
import type { ApiResponse, PaginatedResponse } from '../../types/api'
import type { ProjectFormValues } from './types'

export const fetchProjects = async (page: number, signal?: AbortSignal): Promise<PaginatedResponse<Project>> => {
  const { data } = await apiClient.get<PaginatedResponse<Project>>('/projects', { params: { page }, signal })

  return data
}

/** The project with its owner and tasks. The status limits the tasks, but not the task counts. */
export const fetchProject = async (
  id: string,
  { status, signal }: { status?: TaskStatus; signal?: AbortSignal } = {},
): Promise<Project> => {
  const { data } = await apiClient.get<ApiResponse<Project>>(`/projects/${encodeURIComponent(id)}`, {
    params: { status },
    signal,
  })

  return data.data
}

export const createProject = async (values: ProjectFormValues): Promise<Project> => {
  const { data } = await apiClient.post<ApiResponse<Project>>('/projects', values)

  return data.data
}

/** Fields that are left out keep their value. */
export const updateProject = async (id: number, values: Partial<ProjectFormValues>): Promise<Project> => {
  const { data } = await apiClient.put<ApiResponse<Project>>(`/projects/${id}`, values)

  return data.data
}

export const deleteProject = async (id: number): Promise<void> => {
  await apiClient.delete(`/projects/${id}`)
}
