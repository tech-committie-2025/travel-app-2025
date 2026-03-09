import React, { createContext, useContext, useMemo, useState } from 'react'
import axios from 'axios'
import type { Station } from '../station/types'
import type { Result } from './types'

export type Category = 
  | 'SIGHTSEEING'
  | 'NATURE'
  | 'SHOPPING'
  | 'ENTERTAINMENT'
  | 'LEISURE'
export type SortKey = 'price' | 'time'
export type SortOrder = 'asc' | 'desc'

export type SearchContextValue = {
  // 出発駅
  originStation: Station | null
  setOriginStation: React.Dispatch<React.SetStateAction<Station | null>>

  // 条件
  minutes: number | ''
  setMinutes: React.Dispatch<React.SetStateAction<number | ''>>
  yen: number | ''
  setYen: React.Dispatch<React.SetStateAction<number | ''>>

  // カテゴリ
  catSel: Record<Category, boolean>
  setCatSel: React.Dispatch<React.SetStateAction<Record<Category, boolean>>>
  allCats: readonly Category[]

  // 並び替え
  sortKey: SortKey
  setSortKey: React.Dispatch<React.SetStateAction<SortKey>>
  sortOrder: SortOrder
  setSortOrder: React.Dispatch<React.SetStateAction<SortOrder>>

  // 検索
  loading: boolean
  search: () => Promise<void>

  // プリセット
  MINUTE_PRESETS: readonly number[]
  YEN_PRESETS: readonly number[]

  // 結果
  results: Result[]
  setResults: React.Dispatch<React.SetStateAction<Result[]>>

  // マップ↔カード連動
  hoveredPlaceId: string | null
  setHoveredPlaceId: React.Dispatch<React.SetStateAction<string | null>>
  selectedPlaceId: string | null
  setSelectedPlaceId: React.Dispatch<React.SetStateAction<string | null>>
}

const SearchContext = createContext<SearchContextValue | null>(null)

const ALL_CATS = ['SIGHTSEEING', 'NATURE', 'SHOPPING', 'ENTERTAINMENT', 'LEISURE'] as const
const MINUTE_PRESETS = [60, 120, 180] as const
const YEN_PRESETS = [500, 1000, 5000, 10000] as const

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'

  const [originStation, setOriginStation] = useState<Station | null>(null)
  const [minutes, setMinutes] = useState<number | ''>('')
  const [yen, setYen] = useState<number | ''>('')

  const [catSel, setCatSel] = useState<Record<Category, boolean>>({
    SIGHTSEEING: true,
    NATURE: true,
    SHOPPING: true,
    ENTERTAINMENT: true,
    LEISURE: true,
  })

  const [sortKey, setSortKey] = useState<SortKey>('price')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')

  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Result[]>([])

  // マップ↔カード連動
  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null)
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)

  const search = async () => {
    setLoading(true)
    try {
      const params: Record<string, string | number> = {}

      // 出発駅
      if (originStation?.id) params.originStationId = originStation.id

      // 条件
      if (minutes !== '') params.maxMinutes = minutes
      if (yen !== '') params.maxYen = yen

      // カテゴリ（全選択は省略）
      const cats = ALL_CATS.filter((c) => !!catSel[c])
      if (cats.length && cats.length < ALL_CATS.length) params.categories = cats.join(',')

      // 並び替え
      params.sort = sortKey
      params.order = sortOrder

      const r = await axios.get(`${base}/suggest`, { params })
      setResults(r.data?.results ?? [])
    } finally {
      setLoading(false)
    }
  }

  const value = useMemo<SearchContextValue>(() => {
    return {
      originStation,
      setOriginStation,
      minutes,
      setMinutes,
      yen,
      setYen,
      catSel,
      setCatSel,
      allCats: ALL_CATS,
      sortKey,
      setSortKey,
      sortOrder,
      setSortOrder,
      loading,
      search,
      MINUTE_PRESETS,
      YEN_PRESETS,
      results,
      setResults,
      hoveredPlaceId,
      setHoveredPlaceId,
      selectedPlaceId,
      setSelectedPlaceId,
    }
  }, [originStation, minutes, yen, catSel, sortKey, sortOrder, loading, results, hoveredPlaceId, selectedPlaceId])

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export function useSearchContext(): SearchContextValue {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error('useSearchContext must be used within SearchProvider')
  return ctx
}