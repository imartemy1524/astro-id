import { IsString, IsOptional, IsArray } from 'class-validator'

export class SubmitAnswerDto {
  @IsString()
  questionId: string

  @IsOptional()
  @IsString()
  value?: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  selectedOptions?: string[]
}

export class SubmitSubquestionAnswerDto {
  @IsString()
  subquestionId: string

  @IsOptional()
  @IsString()
  value?: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  selectedOptions?: string[]
}

export class SubmitAllAnswersDto {
  @IsArray()
  answers: SubmitAnswerDto[]

  @IsOptional()
  @IsArray()
  subquestionAnswers?: SubmitSubquestionAnswerDto[]
}
