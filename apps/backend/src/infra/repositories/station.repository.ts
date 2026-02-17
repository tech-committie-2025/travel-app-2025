import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class StationRepository {
  constructor(private prisma: PrismaService) {}

  searchByName(q: string, take: number) {
    return this.prisma.station.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      orderBy: { name: 'asc' },
      take,
      select: { id: true, name: true, city: true, lat: true, lng: true },
    })
  }

  findAllForNearest(take = 1000) {
    return this.prisma.station.findMany({
      take,
      select: { id: true, name: true, city: true, lat: true, lng: true },
    })
  }

  findByIds(ids: string[]) {
    return this.prisma.station.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, city: true, lat: true, lng: true },
    })
  }

  findById(id: string) {
    return this.prisma.station.findUnique({
      where: { id },
      select: { id: true, name: true, city: true, lat: true, lng: true },
    })
  }
}