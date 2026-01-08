import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // ★ 開発用：毎回作り直す前提（必要なら upsert に変えてOK）
  await prisma.stationEdge.deleteMany()
  await prisma.place.deleteMany()
  await prisma.station.deleteMany()

  // ---- Stations（例：最小の主要駅）----
  const stations = await prisma.station.createManyAndReturn({
    data: [
      { id: 'st_tokyo', name: '東京', city: '東京', lat: 35.681236, lng: 139.767125 },
      { id: 'st_shinagawa', name: '品川', city: '東京', lat: 35.628471, lng: 139.73876 },
      { id: 'st_shibuya', name: '渋谷', city: '東京', lat: 35.658034, lng: 139.701636 },
      { id: 'st_shinjuku', name: '新宿', city: '東京', lat: 35.690921, lng: 139.700258 },
      { id: 'st_yokohama', name: '横浜', city: '神奈川', lat: 35.465729, lng: 139.622453 },
      { id: 'st_kawasaki', name: '川崎', city: '神奈川', lat: 35.531743, lng: 139.696999 },
    ],
  })

  const byId = new Map(stations.map(s => [s.id, s]))

  // ---- StationEdges（駅間の概算）----
  // minutes/priceYen は「だいたい」でOK。まずネットワークを作るのが最優先。
  await prisma.stationEdge.createMany({
    data: [
      // 東海道・京浜東北っぽいイメージ
      { fromId: 'st_tokyo', toId: 'st_shinagawa', minutes: 10, priceYen: 170, bidirectional: true },
      { fromId: 'st_shinagawa', toId: 'st_kawasaki', minutes: 10, priceYen: 240, bidirectional: true },
      { fromId: 'st_kawasaki', toId: 'st_yokohama', minutes: 10, priceYen: 170, bidirectional: true },

      // 山手線っぽいイメージ
      { fromId: 'st_shibuya', toId: 'st_shinjuku', minutes: 7, priceYen: 170, bidirectional: true },
      { fromId: 'st_shinjuku', toId: 'st_tokyo', minutes: 14, priceYen: 210, bidirectional: true },

      // 品川⇄渋谷（埋め）
      { fromId: 'st_shinagawa', toId: 'st_shibuya', minutes: 13, priceYen: 210, bidirectional: true },
    ],
  })

  // ---- Places（例：最小）----
  await prisma.place.createMany({
    data: [
      {
        id: 'pl_hikarie',
        name: '渋谷ヒカリエ',
        city: '東京',
        lat: 35.6595,
        lng: 139.7034,
        estMinutes: 0,
        priceYen: 0,
        categoryInternal: 'MALL',
        categoryRaw: null,
        nearestStationId: 'st_shibuya',
      },
      {
        id: 'pl_tokyo_station',
        name: '東京駅丸の内駅舎',
        city: '東京',
        lat: 35.681236,
        lng: 139.767125,
        estMinutes: 0,
        priceYen: 0,
        categoryInternal: 'LANDMARK',
        categoryRaw: null,
        nearestStationId: 'st_tokyo',
      },
      {
        id: 'pl_yokohama_mm',
        name: 'みなとみらい',
        city: '神奈川',
        lat: 35.4575,
        lng: 139.6365,
        estMinutes: 0,
        priceYen: 0,
        categoryInternal: 'LANDMARK',
        categoryRaw: null,
        nearestStationId: 'st_yokohama',
      },
    ],
  })

  // 目安用に Place の estMinutes / priceYen を「駅到達コスト」から後付けしても良いが、
  // 今日はアイソクローンAPIが主目的なので省略。
  console.log('Seed finished:', { stations: stations.length })
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })