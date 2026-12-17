import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type ShellUiContextValue = {
  sessionActive: boolean
  setSessionActive: (active: boolean) => void
}

const ShellUiContext = createContext<ShellUiContextValue | null>(null)

export function ShellUiProvider({ children }: { children: ReactNode }) {
  const [sessionActive, setSessionActiveState] = useState(false)
  const setSessionActive = useCallback((active: boolean) => {
    setSessionActiveState(active)
  }, [])

  const value = useMemo(
    () => ({ sessionActive, setSessionActive }),
    [sessionActive, setSessionActive],
  )

  return <ShellUiContext.Provider value={value}>{children}</ShellUiContext.Provider>
}

export function useShellUi() {
  const ctx = useContext(ShellUiContext)
  if (!ctx) {
    throw new Error('useShellUi debe usarse dentro de ShellUiProvider')
  }
  return ctx
}
