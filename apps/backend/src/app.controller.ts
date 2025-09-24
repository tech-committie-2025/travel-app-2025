import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PlaceCategory } from '@prisma/client';
import { haversineKm } from './utils/geo';

type SortKey = 'price' | 'time';
type SortOrder = 'asc' | 'desc';

@Controller()
export class AppController {
  constructor(private prisma: PrismaService) {}

  @Get('health')
  health() {
    return { ok: true, ts: new Date().toISOString() };
  }

  @Get('categories')
  categories() {
    return Object.values(PlaceCategory); // ["LANDMARK","MALL"]
  }

  @Get('stations')
  async stations(@Query('q') q?: string, @Query('limit') limit?: string) {
    const take = Math.min(parseInt(limit ?? '20'), 50);
    const where = q
      ? { name: { contains: q, mode: 'insensitive' as const } }
      : {};
    const list = await this.prisma.station.findMany({
      where, take, orderBy: { name: 'asc' },
    });
    return list.map(s => ({ id: s.id, name: s.name, city: s.city, lat: s.lat, lng: s.lng }));
  }

  @Get('stations/nearest')
  async nearestStation(@Query('lat') lat?: string, @Query('lng') lng?: string) {
    if (!lat || !lng) return { error: 'lat,lng required' };
    const stations = await this.prisma.station.findMany({ take: 200 }); // 小規模MVP
    let best: any = null;
    for (const s of stations) {
      const d = haversineKm(parseFloat(lat), parseFloat(lng), s.lat, s.lng);
      if (!best || d < best.distKm) best = { id: s.id, name: s.name, city: s.city, distKm: d };
    }
    return best;
  }
  
  // 例: /suggest?maxMinutes=60&maxYen=1000&categories=LANDMARK,MALL
  @Get('suggest')
  async suggest(
    @Query('maxMinutes') maxMinutes?: string,
    @Query('maxYen') maxYen?: string,
    @Query('categories') categories?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('sort') sort?: SortKey,
    @Query('order') order?: SortOrder,
  ) {
    const minutes = maxMinutes ? parseInt(maxMinutes) : undefined;
    const yen = maxYen ? parseInt(maxYen) : undefined;
    const parsedCategories = categories
      ? categories.split(',').map(s => s.trim()).filter(Boolean)
      : undefined;

    const where: any = {};
    if (minutes !== undefined) where.estMinutes = { lte: minutes };
    if (yen !== undefined) where.priceYen = { lte: yen };
    if (parsedCategories?.length) {
      where.category = { in: parsedCategories as PlaceCategory[] };
    }

    const sortKey = sort ?? 'price';
    const sortOrder = order ?? 'asc';
    const orderBy =
      sortKey === 'time'
        ? [{ estMinutes: sortOrder }]
        : [{ priceYen: sortOrder as 'asc' | 'desc' }, { estMinutes: 'asc' as const }];

    const take = Math.min(parseInt(limit ?? '50'), 100);
    const skip = Math.max(parseInt(offset ?? '0'), 0);

    const [count, results] = await this.prisma.$transaction([
      this.prisma.place.count({ where }),
      this.prisma.place.findMany({
        where,
        include: { nearestStation: true },
        orderBy: [{ priceYen: 'asc' }, { estMinutes: 'asc' }],
        take,
        skip,
      }),
    ]);

    return {
      count,
      results: results.map(r => ({
        id: r.id,
        name: r.name,
        category: r.category,
        city: r.city,
        estMinutes: r.estMinutes,
        priceYen: r.priceYen,
        nearestStation: {
          id: r.nearestStation.id,
          name: r.nearestStation.name,
          city: r.nearestStation.city,
        },
      })),
    };
  }
}