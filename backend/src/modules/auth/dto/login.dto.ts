import { IsEmail, IsString } from 'class-validator'

export class LoginDto {
  @IsEmail({ allow_ip_domain: true, require_tld: false })
  email: string

  @IsString()
  password: string
}
