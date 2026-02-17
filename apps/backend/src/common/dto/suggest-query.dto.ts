import { IsIn, IsInt, IsOptional, IsPositive } from 'class-validator'
import { Transform } from 'class-transformer'

export class SuggestQueryDto {
  @IsOptional()
  @Transform(({ value }) => value !== undefined ? parseInt(value, 10) : undefined)
  @IsInt()
  @IsPositive()
  maxMinutes?: number

  @IsOptional()
  @Transform(({ value }) => value !== undefined ? parseInt(value, 10) : undefined)
  @IsInt()
  @IsPositive()
  maxYen?: number

  @IsOptional()
  categories?: string

  @IsOptional()
  @IsIn(['price', 'time'])
  sort?: 'price' | 'time'

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc'

  @IsOptional()
  @Transform(({ value }) => value !== undefined ? parseInt(value, 10) : undefined)
  @IsInt()
  offset?: number

  @IsOptional()
  @Transform(({ value }) => value !== undefined ? parseInt(value, 10) : undefined)
  @IsInt()
  limit?: number
}