export type Category = 'LANDMARK' | 'MALL' | 'PARK' | 'MUSEUM'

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
}

export const CAT_LABEL: Record<Category, string> = {
  LANDMARK: '観光地',
  MALL: '大型商業施設',
  PARK: '公園',
  MUSEUM: '美術館/博物館',
}