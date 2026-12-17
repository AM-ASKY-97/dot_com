import { useContext } from 'react'
import { NotificationContext, type Notify } from '../contexts/NotificationContext'

export const useNotify = (): Notify => {
  const notify = useContext(NotificationContext)

  if (!notify) {
    throw new Error('useNotify must be used inside NotificationProvider.')
  }

  return notify
}
