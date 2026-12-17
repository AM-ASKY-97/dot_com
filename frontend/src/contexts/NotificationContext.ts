import { createContext } from 'react'

export type Notify = (message: string) => void

export const NotificationContext = createContext<Notify | null>(null)
