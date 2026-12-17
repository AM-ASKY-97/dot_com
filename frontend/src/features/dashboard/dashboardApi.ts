import { apiClient } from '../../services/apiClient'
import type { ApiResponse } from '../../types/api'
import type { DashboardStatistics } from './types'

export const fetchDashboardStatistics = async (signal?: AbortSignal): Promise<DashboardStatistics> => {
  const { data } = await apiClient.get<ApiResponse<DashboardStatistics>>('/dashboard', { signal })

  return data.data
}
