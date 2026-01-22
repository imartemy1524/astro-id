import { IsString, IsDateString, IsEnum, IsOptional } from 'class-validator'
import { RoundType } from '@prisma/client'

export class CreateRoundDto {
  @IsString()
  name: string

  @IsEnum(RoundType)
  type: RoundType

  @IsDateString()
  startTime: string

  @IsOptional()
  @IsDateString()
  endTime?: string
}
