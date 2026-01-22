import { IsString } from 'class-validator'

export class CreateAppealDto {
  @IsString()
  submissionId: string

  @IsString()
  reason: string
}
