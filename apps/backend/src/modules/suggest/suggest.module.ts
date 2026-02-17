import { Module } from '@nestjs/common'
import { SuggestController } from './suggest.controller'
import { SuggestService } from './suggest.service'
import { PlaceRepository } from '../../infra/repositories/place.repository'
import { PrismaModule } from '../../infra/prisma/prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [SuggestController],
  providers: [SuggestService, PlaceRepository],
})
export class SuggestModule {}