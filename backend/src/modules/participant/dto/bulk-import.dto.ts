import { IsString, IsArray, ValidateNested, IsInt, IsOptional, Min, Max } from 'class-validator'
import { Type } from 'class-transformer'

class ParticipantRow {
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

export class BulkImportDto {
  @IsString()
  venueId: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParticipantRow)
  participants: ParticipantRow[]
}
