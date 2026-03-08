import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { Result } from '../search/types'

const STORAGE_KEY = 'travel-spark-favorites'

function loadFromStorage(): Result[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
}

type FavoritesContextValue = {
  favorites: Result[]
  toggle: (result: Result) => void
  isFavorite: (id: string) => boolean
  clear: () => void
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Result[]>(loadFromStorage)

  const toggle = useCallback((result: Result) => {
    setFavorites(prev => {
      const next = prev.some(f => f.id === result.id)
        ? prev.filter(f => f.id !== result.id)
        : [...prev, result]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const isFavorite = useCallback((id: string) => favorites.some(f => f.id === id), [favorites])

  const clear = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setFavorites([])
  }, [])

  return (
    <FavoritesContext.Provider value={{ favorites, toggle, isFavorite, clear }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider')
  return ctx
}
