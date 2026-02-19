import axios from 'axios'

export type IsochroneMode = 'minutes' | 'yen'

export type IsochronePoint = {
  id: string
  name: string
  city: string | null
  lat: number
  lng: number
  cost: number
  path: string[] // 経路（駅名の配列）
}

export type IsochroneResponse = {
  origin: { id: string; name: string; city: string | null; lat: number; lng: number }
  mode: IsochroneMode
  limit: number
  count: number
  points: IsochronePoint[]
}

export async function fetchReachableStations(params: {
  baseUrl: string
  originStationId: string
  limitMinutes?: number
  limitYen?: number
}): Promise<IsochroneResponse> {
  const r = await axios.get<IsochroneResponse>(`${params.baseUrl}/isochrone/stations`, {
    params: {
      originStationId: params.originStationId,
      limitMinutes: params.limitMinutes,
      limitYen: params.limitYen,
    },
  })
  return r.data
}