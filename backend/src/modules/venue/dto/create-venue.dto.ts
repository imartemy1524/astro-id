import { IsString, IsOptional } from 'class-validator'

export class CreateVenueDto {
  @IsString()
  olympiadId: string

  @IsString()
  name: string

  @IsOptional()
  @IsString()
  address?: string

  @IsOptional()
  @IsString()
  timezone?: string

  @IsOptional()
  organizerId?: string
}
