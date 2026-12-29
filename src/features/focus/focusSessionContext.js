import { createContext, useContext } from 'react'

export const FocusSessionContext = createContext(null)

export function useFocusSession() {
  const context = useContext(FocusSessionContext)
  if (!context) throw new Error('useFocusSession must be used within FocusSessionProvider')
  return context
}
