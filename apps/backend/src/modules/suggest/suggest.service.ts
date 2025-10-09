import { Prisma } from '@prisma/client'
import { Injectable } from '@nestjs/common'
import { PlaceRepository } from '../../infra/repositories/place.repository'

@Injectable()
export class SuggestService {
  constructor(private places: PlaceRepository) {}

  async search(params: {
    maxMinutes?: number
    maxYen?: number
    categories?: string[] // internal category list
    sort?: 'price' | 'time'
    order?: 'asc' | 'desc'
    offset?: number
    limit?: number
  }) {
    const take = Math.min(Math.max(params.limit ?? 24, 1), 100)
    const skip = Math.max(params.offset ?? 0, 0)

    const and: any[] = []
    if (params.maxMinutes !== undefined) and.push({ estMinutes: { lte: params.maxMinutes } })
    if (params.maxYen !== undefined) and.push({ priceYen: { lte: params.maxYen } })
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
      })),
    }
  }
}