import { createContext, useContext } from 'react'

export const FocusImmersionContext = createContext({
  active: false,
  dimmed: false,
  setImmersion: () => {},
})

export function useFocusImmersionState() {
  return useContext(FocusImmersionContext)
}
