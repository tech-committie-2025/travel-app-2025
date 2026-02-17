import { Controller, Get, Header, Query } from '@nestjs/common'
import { StationsService } from './stations.service'

@Controller('stations')
export class StationsController {
  constructor(private readonly service: StationsService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(@Query('query') query?: string, @Query('limit') limit?: string) {
    if (!query) return []
    const take = Math.min(parseInt(limit ?? '20', 10), 50)
    return this.service.searchByName(query, take)
  }

  @Get('nearest')
  @Header('Cache-Control', 'no-store')
  async nearest(@Query('lat') lat?: string, @Query('lng') lng?: string) {
    if (!lat || !lng) return { error: 'lat,lng required' }
    return this.service.nearest(parseFloat(lat), parseFloat(lng))
  }
}