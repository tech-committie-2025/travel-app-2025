import { useState } from 'react'
import axios from 'axios'
import { Result, Category } from './types'
import type { Station } from '../station/types'

export function useSearch() {
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001'
  const [originStation, setOriginStation] = useState<Station | null>(null)
  const [minutes, setMinutes] = useState<number | ''>('')
  const [yen, setYen] = useState<number | ''>('')
  const [catSel, setCatSel] = useState<Record<string, boolean>>({
    LANDMARK: true, MALL: true, PARK: false, MUSEUM: false,
  })
  const [allCats] = useState<Category[]>(['LANDMARK', 'MALL', 'PARK', 'MUSEUM'])
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(false)
  const [sortKey, setSortKey] = useState<'price' | 'time'>('price')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  const MINUTE_PRESETS = [60, 120, 180] as const
  const YEN_PRESETS = [500, 1000, 5000, 10000] as const

  const search = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (minutes !== '') params.maxMinutes = minutes
      if (yen !== '') params.maxYen = yen
      if (originStation?.id) params.originStationId = originStation.id
      const cats = allCats.filter(c => catSel[c])
      if (cats.length && cats.length < allCats.length) params.categories = cats.join(',')
      params.sort = sortKey
      params.order = sortOrder
      const r = await axios.get(`${base}/suggest`, { params })
      setResults(r.data.results ?? [])
    } finally {
      setLoading(false)
    }
  }

  return {
    minutes, setMinutes,
    yen, setYen,
    catSel, setCatSel,
    allCats,
    results, setResults,
    loading,
    sortKey, setSortKey,
    sortOrder, setSortOrder,
    search,
    MINUTE_PRESETS, YEN_PRESETS,
    originStation, setOriginStation,
  }
}
export type ReturnTypeUseSearch = ReturnType<typeof useSearch>