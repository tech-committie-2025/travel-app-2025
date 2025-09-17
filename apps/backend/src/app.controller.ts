import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Controller()
export class AppController {
  constructor(private prisma: PrismaService) {}

  @Get('health')
  health() {
    return { ok: true, ts: new Date().toISOString() };
  }

  @Get('suggest')
  async suggest(@Query('maxHours') maxHours?: string, @Query('maxYen') maxYen?: string) {
    const hours = maxHours ? parseFloat(maxHours) : undefined;
    const yen = maxYen ? parseInt(maxYen) : undefined;

    const where: any = {};
    if (hours !== undefined) where.hours = { lte: hours };
    if (yen !== undefined) where.priceYen = { lte: yen };

    const results = await this.prisma.place.findMany({
      where,
      orderBy: [{ priceYen: 'asc' }, { hours: 'asc' }],
      take: 20
    });

    return { count: results.length, results };
  }
}