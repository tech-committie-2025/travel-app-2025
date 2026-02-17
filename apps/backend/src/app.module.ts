import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { SuggestModule } from './modules/suggest/suggest.module'
import { StationsModule } from './modules/stations/stations.module'
import { IsochroneModule } from './modules/isochrone/isochrone.module'
import { HealthModule } from './modules/health/health.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // envFilePath: ['apps/backend/.env', '.env'], // 必要なら
    }),
    StationsModule,
    SuggestModule,
    IsochroneModule,
    HealthModule,
  ],
})
export class AppModule {}