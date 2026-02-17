import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Prisma } from '@prisma/client'

@Injectable()
export class PlaceRepository {
  constructor(private prisma: PrismaService) {}

  count(where: Prisma.PlaceWhereInput) {
    return this.prisma.place.count({ where })
  }

  findMany(params: {
    where: Prisma.PlaceWhereInput
    orderBy: Prisma.PlaceOrderByWithRelationInput
    skip: number
    take: number
  }) {
    const { where, orderBy, skip, take } = params
    return this.prisma.place.findMany({
      where,
      orderBy,
      skip,
      take,
      include: { nearestStation: { select: { id: true, name: true, city: true } } },
    })
  }
}