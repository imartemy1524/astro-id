import { IsString, IsInt, IsOptional, IsObject, Min } from 'class-validator'

export class CreateTaskDto {
  @IsInt()
  @Min(1)
  number: number

  @IsOptional()
  @IsString()
  title?: string

  @IsInt()
  @Min(1)
  maxScore: number

  @IsOptional()
  @IsObject()
  criteria?: Record<string, number>
}
