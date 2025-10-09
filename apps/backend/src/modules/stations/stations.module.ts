import { Module } from '@nestjs/common'
import { StationsController } from './stations.controller'
import { StationsService } from './stations.service'
import { StationRepository } from '../../infra/repositories/station.repository'
import { PrismaModule } from '../../infra/prisma/prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [StationsController],
  providers: [StationsService, StationRepository],
})
export class StationsModule {}