import { IsInt, IsBoolean, IsOptional, IsString, IsDateString, Min } from 'class-validator'

export class CreateOnlineRoundSettingsDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  durationMinutes?: number

  @IsOptional()
  @IsBoolean()
  shuffleQuestions?: boolean

  @IsOptional()
  @IsBoolean()
  shuffleOptions?: boolean

  @IsOptional()
  @IsBoolean()
  showResults?: boolean

  @IsOptional()
  @IsBoolean()
  allowLateSubmit?: boolean

  @IsOptional()
  @IsString()
  instructions?: string
}

export class UpdateOnlineRoundSettingsDto extends CreateOnlineRoundSettingsDto {
  @IsOptional()
  @IsDateString()
  resultsPublishedAt?: string
}
