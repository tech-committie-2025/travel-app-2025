import { Injectable } from '@nestjs/common'
import { StationRepository } from '../../infra/repositories/station.repository'
import { haversineKm } from '../../common/utils/geo.util'

@Injectable()
export class StationsService {
  constructor(private stations: StationRepository) {}

  searchByName(q: string, take: number) {
    return this.stations.searchByName(q, take)
  }

  async nearest(lat: number, lng: number) {
    const list = await this.stations.findAllForNearest(1000)
    let best: any = null
    for (const s of list) {
      const d = haversineKm(lat, lng, s.lat, s.lng)
      if (!best || d < best.distKm) best = { ...s, distKm: d }
    }
    return best
  }
}