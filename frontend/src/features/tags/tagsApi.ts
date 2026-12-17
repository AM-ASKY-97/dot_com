import { apiClient } from '../../services/apiClient'
import type { Tag } from '../../types'
import type { ApiResponse } from '../../types/api'
import type { TagFormValues } from './types'

/** Every tag, sorted by name. */
export const fetchTags = async (signal?: AbortSignal): Promise<Tag[]> => {
  const { data } = await apiClient.get<ApiResponse<Tag[]>>('/tags', { signal })

  return data.data
}

export const fetchTag = async (id: string, signal?: AbortSignal): Promise<Tag> => {
  const { data } = await apiClient.get<ApiResponse<Tag>>(`/tags/${encodeURIComponent(id)}`, { signal })

  return data.data
}

export const createTag = async (values: TagFormValues): Promise<Tag> => {
  const { data } = await apiClient.post<ApiResponse<Tag>>('/tags', values)

  return data.data
}

export const updateTag = async (id: number, values: TagFormValues): Promise<Tag> => {
  const { data } = await apiClient.put<ApiResponse<Tag>>(`/tags/${id}`, values)

  return data.data
}

export const deleteTag = async (id: number): Promise<void> => {
  await apiClient.delete(`/tags/${id}`)
}
