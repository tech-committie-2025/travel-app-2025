import { Module } from '@nestjs/common'
import { IsochroneController } from './isochrone.controller'
import { IsochroneService } from './isochrone.service'
import { PrismaModule } from '../../infra/prisma/prisma.module'
import { StationRepository } from '../../infra/repositories/station.repository'
import { StationEdgeRepository } from '../../infra/repositories/station-edge.repository'

@Module({
  imports: [PrismaModule],
  controllers: [IsochroneController],
  providers: [IsochroneService, StationRepository, StationEdgeRepository],
  exports: [IsochroneService, StationRepository, StationEdgeRepository],
})
export class IsochroneModule {}