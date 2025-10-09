import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { SuggestModule } from './modules/suggest/suggest.module'
import { StationsModule } from './modules/stations/stations.module'
import { HealthModule } from './modules/health/health.module' // ← 追加(任意)

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // monorepo で .env の場所がズレる場合は追記:
      // envFilePath: ['apps/backend/.env', '.env'],
    }),
    StationsModule,
    SuggestModule,
    HealthModule,
  ],
})
export class AppModule {}