import { BadRequestException, Injectable } from '@nestjs/common'
import { StationRepository } from '../../infra/repositories/station.repository'
import { StationEdgeRepository } from '../../infra/repositories/station-edge.repository'

type Edge = {
  to: string
  minutes: number
  priceYen: number
}

class MinHeap<T> {
  private data: T[] = []
  constructor(private less: (a: T, b: T) => boolean) {}

  push(x: T) {
    this.data.push(x)
    this.bubbleUp(this.data.length - 1)
  }
  pop(): T | undefined {
    if (this.data.length === 0) return undefined
    const top = this.data[0]
    const last = this.data.pop()!
    if (this.data.length > 0) {
      this.data[0] = last
      this.bubbleDown(0)
    }
    return top
  }
  get size() {
    return this.data.length
  }
  private bubbleUp(i: number) {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2)
      if (this.less(this.data[p], this.data[i])) break
      ;[this.data[p], this.data[i]] = [this.data[i], this.data[p]]
      i = p
    }
  }
  private bubbleDown(i: number) {
    const n = this.data.length
    while (true) {
      let m = i
      const l = i * 2 + 1
      const r = i * 2 + 2
      if (l < n && !this.less(this.data[m], this.data[l])) m = l
      if (r < n && !this.less(this.data[m], this.data[r])) m = r
      if (m === i) break
      ;[this.data[m], this.data[i]] = [this.data[i], this.data[m]]
      i = m
    }
  }
}

@Injectable()
export class IsochroneService {
  private graphCache: Map<string, Edge[]> | null = null

  constructor(
    private stations: StationRepository,
    private edges: StationEdgeRepository,
  ) {}

  private async buildGraph(): Promise<Map<string, Edge[]>> {
    if (this.graphCache) return this.graphCache

    const list = await this.edges.listAll()
    const g = new Map<string, Edge[]>()

    const add = (from: string, to: string, minutes: number, priceYen: number) => {
      const arr = g.get(from) ?? []
      arr.push({ to, minutes, priceYen })
      g.set(from, arr)
    }

    for (const e of list) {
      add(e.fromId, e.toId, e.minutes, e.priceYen)
      if (e.bidirectional) add(e.toId, e.fromId, e.minutes, e.priceYen)
    }

    this.graphCache = g
    return g
  }

  private dijkstra(
    graph: Map<string, Edge[]>,
    origin: string,
    weight: (e: Edge) => number,
    limit: number,
  ): { dist: Map<string, number>; parent: Map<string, string> } {
    const dist = new Map<string, number>()
    const parent = new Map<string, string>()
    dist.set(origin, 0)

    const pq = new MinHeap<{ id: string; d: number }>((a, b) => a.d < b.d)
    pq.push({ id: origin, d: 0 })

    while (pq.size > 0) {
      const cur = pq.pop()!
      if (cur.d !== (dist.get(cur.id) ?? Infinity)) continue
      if (cur.d > limit) continue

      const nexts = graph.get(cur.id) ?? []
      for (const e of nexts) {
        const nd = cur.d + weight(e)
        if (nd > limit) continue
        const prev = dist.get(e.to)
        if (prev === undefined || nd < prev) {
          dist.set(e.to, nd)
          parent.set(e.to, cur.id)
          pq.push({ id: e.to, d: nd })
        }
      }
    }

    return { dist, parent }
  }

  private buildPath(parent: Map<string, string>, origin: string, target: string): string[] {
    if (origin === target) return [origin]
    const path: string[] = []
    let current = target
    while (current) {
      path.unshift(current)
      const p = parent.get(current)
      if (!p || p === current) break
      current = p
    }
    return path
  }

  async reachableStations(params: {
    originStationId: string
    limitMinutes?: number
    limitYen?: number
  }) {
    const { originStationId, limitMinutes, limitYen } = params
    if (!limitMinutes && !limitYen) {
      throw new BadRequestException('Either limitMinutes or limitYen is required')
    }
    if (limitMinutes && limitYen) {
      throw new BadRequestException('Provide only one: limitMinutes or limitYen')
    }

    const origin = await this.stations.findById(originStationId)
    if (!origin) throw new BadRequestException('originStationId not found')

    const graph = await this.buildGraph()

    const mode = limitMinutes ? 'minutes' : 'yen'
    const limit = limitMinutes ?? limitYen ?? 0
    const { dist, parent } = this.dijkstra(
      graph,
      originStationId,
      mode === 'minutes' ? (e) => e.minutes : (e) => e.priceYen,
      limit,
    )

    const ids = Array.from(dist.keys())
    const list = await this.stations.findByIds(ids)

    // 駅名マップを作成（経路復元用）
    const stationMap = new Map(list.map(s => [s.id, s]))
    stationMap.set(origin.id, origin)

    // コストと経路を返す
    const points = list.map(s => {
      const path = this.buildPath(parent, originStationId, s.id)
      const pathNames = path.map(id => stationMap.get(id)?.name ?? id)
      
      return {
        id: s.id,
        name: s.name,
        city: s.city ?? null,
        lat: s.lat,
        lng: s.lng,
        cost: dist.get(s.id) ?? 0,
        path: pathNames,
      }
    })

    return {
      origin,
      mode,
      limit,
      count: points.length,
      points,
    }
  }
}