import { useCallback } from 'react'
import { useParams } from 'react-router'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useAuth } from '../../hooks/useAuth'
import { fetchTask } from './tasksApi'

export function useTask() {
  const { projectId = '', taskId = '' } = useParams()
  const { user } = useAuth()
  const request = useCallback(
    (signal: AbortSignal) => fetchTask(projectId, taskId, signal),
    [projectId, taskId],
  )
  const query = useApiQuery(request)

  return { ...query, isOwner: query.data !== undefined && query.data.project?.user_id === user?.id }
}
