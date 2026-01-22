import { IsString, IsOptional } from 'class-validator'

export class UpdateVenueDto {
  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @IsString()
  address?: string

  @IsOptional()
  @IsString()
  timezone?: string

  @IsOptional()
  @IsString()
  organizerId?: string
}
