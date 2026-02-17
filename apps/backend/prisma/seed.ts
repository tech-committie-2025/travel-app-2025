// apps/backend/prisma/seed.ts
import { PrismaClient, Prisma } from '@prisma/client'
import { stations } from './seed-data/stations-osm'
import { stationEdges } from './seed-data/edges-osm'
import { places } from './seed-data/places-osm'

const prisma = new PrismaClient()

async function main() {
  console.log('[seed] start')

  // 再現性優先：毎回入れ直し
  await prisma.stationEdge.deleteMany()
  await prisma.place.deleteMany()
  await prisma.station.deleteMany()

  // Station
  await prisma.station.createMany({
    data: [...stations] as Prisma.StationCreateManyInput[], // ★ readonly 対策
  })

  // StationEdge
  await prisma.stationEdge.createMany({
    data: [...stationEdges] as Prisma.StationEdgeCreateManyInput[], // ★ readonly 対策
  })

  // Place
  await prisma.place.createMany({
    data: [...places] as Prisma.PlaceCreateManyInput[], // ★ readonly 対策
  })

  const [st, ed, pl] = await Promise.all([
    prisma.station.count(),
    prisma.stationEdge.count(),
    prisma.place.count(),
  ])

  console.log(`[seed] done: stations=${st}, edges=${ed}, places=${pl}`)
}

main()
  .catch((e) => {
    console.error('[seed] failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })