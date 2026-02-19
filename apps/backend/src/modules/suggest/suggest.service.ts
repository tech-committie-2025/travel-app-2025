import { Prisma } from '@prisma/client'
import { Injectable } from '@nestjs/common'
import { PlaceRepository } from '../../infra/repositories/place.repository'
import { IsochroneService } from '../isochrone/isochrone.service'

@Injectable()
export class SuggestService {
  constructor(
    private places: PlaceRepository,
    private isochrone: IsochroneService,
  ) {}

  async search(params: {
    originStationId?: string
    maxMinutes?: number
    maxYen?: number
    categories?: string[] // internal category list
    sort?: 'price' | 'time'
    order?: 'asc' | 'desc'
    offset?: number
    limit?: number
  }) {
    const take = Math.min(Math.max(params.limit ?? 100, 1), 1000)
    const skip = Math.max(params.offset ?? 0, 0)

    const and: any[] = []

    // 出発駅指定時：到達可能駅に紐づくPlaceのみ
    let reachableData: Awaited<ReturnType<IsochroneService['reachableStations']>> | null = null
    if (params.originStationId && (params.maxMinutes || params.maxYen)) {
      try {
        reachableData = await this.isochrone.reachableStations({
          originStationId: params.originStationId,
          limitMinutes: params.maxMinutes,
          limitYen: params.maxYen,
        })
        const stationIds = reachableData.points.map(p => p.id)
        if (stationIds.length > 0) {
          and.push({ nearestStationId: { in: stationIds } })
        } else {
          // 到達駅が0なら結果も0
          return { count: 0, results: [] }
        }
      } catch (e) {
        // isochrone失敗時はフォールバック（参考値で検索）
        console.warn('[suggest] isochrone failed, fallback to estMinutes/priceYen', e)
        if (params.maxMinutes !== undefined) and.push({ estMinutes: { lte: params.maxMinutes } })
        if (params.maxYen !== undefined) and.push({ priceYen: { lte: params.maxYen } })
      }
    } else {
      // 出発駅未指定：従来通りPlace.estMinutes/priceYenで検索
      if (params.maxMinutes !== undefined) and.push({ estMinutes: { lte: params.maxMinutes } })
      if (params.maxYen !== undefined) and.push({ priceYen: { lte: params.maxYen } })
    }

    if (params.categories && params.categories.length > 0) {
      and.push({ categoryInternal: { in: params.categories } })
    }

    const where = and.length ? { AND: and } : {}

    const dir: Prisma.SortOrder = params.order === 'desc' ? 'desc' : 'asc'
    const orderBy: Prisma.PlaceOrderByWithRelationInput =
      params.sort === 'time'
          ? { estMinutes: dir }
          : { priceYen: dir }

    const [count, results] = await Promise.all([
      this.places.count(where),
      this.places.findMany({ where, orderBy, skip, take }),
    ])

    // 経路情報のマッピング
    const pathMap = new Map<string, string[]>()
    if (reachableData) {
      for (const point of reachableData.points) {
        pathMap.set(point.id, point.path)
      }
    }

    return {
      count,
      results: results.map(r => ({
        id: r.id,
        name: r.name,
        city: r.city,
        lat: r.lat,
        lng: r.lng,
        estMinutes: r.estMinutes,
        priceYen: r.priceYen,
        categoryInternal: r.categoryInternal,
        categoryRaw: r.categoryRaw ?? null,
        nearestStation: r.nearestStation,
        path: pathMap.get(r.nearestStationId) ?? null, // 経路情報追加
      })),
    }
  }
}