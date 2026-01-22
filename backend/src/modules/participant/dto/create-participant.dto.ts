import { IsString, IsInt, IsOptional, Min, Max } from 'class-validator'

export class CreateParticipantDto {
  @IsString()
  venueId: string

  @IsString()
  firstName: string

  @IsString()
  lastName: string

  @IsOptional()
  @IsString()
  middleName?: string

  @IsInt()
  @Min(1)
  @Max(12)
  grade: number

  @IsOptional()
  @IsString()
  school?: string
}
