import { Controller, Get, Header, Query } from '@nestjs/common'
import { SuggestService } from './suggest.service'
import { SuggestQueryDto } from '../../common/dto/suggest-query.dto'

@Controller()
export class SuggestController {
  constructor(private readonly service: SuggestService) {}

  @Get('suggest')
  @Header('Cache-Control', 'no-store')
  async suggest(@Query() q: SuggestQueryDto) {
    const cats = (q.categories ?? '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean) as Array<'SIGHTSEEING'|'NATURE'|'SHOPPING'|'ENTERTAINMENT'|'LEISURE'>

    return this.service.search({
      originStationId: q.originStationId,
      maxMinutes: q.maxMinutes,
      maxYen: q.maxYen,
      categories: cats.length ? cats : undefined,
      sort: q.sort,
      order: q.order,
      offset: q.offset,
      limit: q.limit,
    })
  }
}