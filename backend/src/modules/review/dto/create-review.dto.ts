import { IsString, IsInt, IsOptional, IsBoolean, Min } from 'class-validator'

export class CreateReviewDto {
  @IsString()
  submissionId: string

  @IsInt()
  @Min(0)
  score: number

  @IsOptional()
  @IsString()
  comment?: string

  @IsOptional()
  @IsBoolean()
  isArbitration?: boolean
}
