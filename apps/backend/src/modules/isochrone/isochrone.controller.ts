import { Controller, Get, Header, Query } from '@nestjs/common'
import { IsochroneService } from './isochrone.service'
import { IsochroneQueryDto } from '../../common/dto/isochrone-query.dto'

@Controller()
export class IsochroneController {
  constructor(private service: IsochroneService) {}

  @Get('isochrone/stations')
  @Header('Cache-Control', 'no-store')
  async stations(@Query() q: IsochroneQueryDto) {
    return this.service.reachableStations({
      originStationId: q.originStationId,
      limitMinutes: q.limitMinutes,
      limitYen: q.limitYen,
    })
  }
}