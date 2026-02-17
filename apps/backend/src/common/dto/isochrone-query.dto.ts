import { Transform } from 'class-transformer'
import { IsInt, IsOptional, IsPositive, IsString } from 'class-validator'

export class IsochroneQueryDto {
  @IsString()
  originStationId!: string

  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : parseInt(value, 10)))
  @IsInt()
  @IsPositive()
  limitMinutes?: number

  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : parseInt(value, 10)))
  @IsInt()
  @IsPositive()
  limitYen?: number
}