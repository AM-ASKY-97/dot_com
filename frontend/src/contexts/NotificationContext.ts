import { createContext } from 'react'

/** Shows a short success message that disappears by itself. */
export type Notify = (message: string) => void

export const NotificationContext = createContext<Notify | null>(null)
