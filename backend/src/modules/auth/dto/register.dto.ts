import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator'
import { UserRole } from '@prisma/client'

export class RegisterDto {
  @IsEmail({ allow_ip_domain: true, require_tld: false })
  email: string

  @IsString()
  @MinLength(6)
  password: string

  @IsString()
  firstName: string

  @IsString()
  lastName: string

  @IsEnum(UserRole)
  role: UserRole
}
