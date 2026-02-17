export type Category = 
  | 'SIGHTSEEING'
  | 'NATURE'
  | 'SHOPPING'
  | 'ENTERTAINMENT'
  | 'LEISURE'

export type Result = {
  id: string
  name: string

  city: string
  lat: number
  lng: number
  estMinutes: number
  priceYen: number
  categoryInternal: Category
  categoryRaw?: string | null
  nearestStation: { id: string; name: string; city?: string | null }
  path?: string[] | null // 経路（駅名の配列）
}

export const CAT_LABEL: Record<Category, string> = {
  SIGHTSEEING: '観光',
  NATURE: '自然',
  SHOPPING: 'ショッピング',
  ENTERTAINMENT: 'エンタメ',
  LEISURE: 'レジャー',
}