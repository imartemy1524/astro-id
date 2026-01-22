import { IsString, IsOptional, IsInt, Min } from 'class-validator'

export class CreateSubmissionDto {
  @IsString()
  participantId: string

  @IsString()
  taskId: string

  @IsString()
  roundId: string

  @IsOptional()
  @IsString()
  fileUrl?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  pageCount?: number
}
