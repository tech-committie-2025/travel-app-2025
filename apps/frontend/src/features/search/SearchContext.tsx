import { createContext, useContext, ReactNode } from 'react'
import { useSearch } from './useSearch'
import type { ReturnTypeUseSearch } from './useSearch'

const SearchContext = createContext<ReturnTypeUseSearch | undefined>(undefined)

export function SearchProvider({ children }: { children: ReactNode }) {
  const search = useSearch()
  return (
    <SearchContext.Provider value={search}>
      {children}
    </SearchContext.Provider>
  )
}

export function useSearchContext() {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error('useSearchContext must be used within SearchProvider')
  return ctx
}