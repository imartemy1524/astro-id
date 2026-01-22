import { IsString, MinLength } from 'class-validator'

export class ParticipantLoginDto {
  @IsString()
  login: string

  @IsString()
  @MinLength(6)
  password: string
}
