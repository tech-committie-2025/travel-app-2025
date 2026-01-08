import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class StationEdgeRepository {
  constructor(private prisma: PrismaService) {}

  async listAll() {
    return this.prisma.stationEdge.findMany({
      select: {
        fromId: true,
        toId: true,
        minutes: true,
        priceYen: true,
        bidirectional: true,
      },
    })
  }
}