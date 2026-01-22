import { IsString, IsInt, IsEnum, IsOptional, Min } from 'class-validator'
import { AppealStatus } from '@prisma/client'

export class ResolveAppealDto {
  @IsEnum(AppealStatus)
  status: AppealStatus

  @IsOptional()
  @IsString()
  resolution?: string

  @IsOptional()
  @IsInt()
  @Min(0)
  newScore?: number
}
