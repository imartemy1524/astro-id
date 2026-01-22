import { IsString, IsInt, IsEnum, IsOptional, IsArray, ValidateNested, Min, IsBoolean } from 'class-validator'
import { Type } from 'class-transformer'
import { QuestionType } from '@prisma/client'

export class CreateOptionDto {
  @IsString()
  label: string

  @IsString()
  content: string

  @IsOptional()
  @IsString()
  imageUrl?: string

  @IsBoolean()
  isCorrect: boolean

  @IsOptional()
  @IsInt()
  order?: number
}

export class CreateSubquestionDto {
  @IsString()
  label: string

  @IsString()
  content: string

  @IsEnum(QuestionType)
  type: QuestionType

  @IsOptional()
  @IsInt()
  @Min(1)
  maxScore?: number

  @IsOptional()
  @IsString()
  correctAnswer?: string

  @IsOptional()
  tolerance?: number

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  options?: CreateOptionDto[]
}

export class CreateQuestionDto {
  @IsInt()
  @Min(1)
  number: number

  @IsEnum(QuestionType)
  type: QuestionType

  @IsString()
  content: string

  @IsOptional()
  @IsString()
  imageUrl?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  maxScore?: number

  @IsOptional()
  @IsString()
  explanation?: string

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  options?: CreateOptionDto[]

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSubquestionDto)
  subquestions?: CreateSubquestionDto[]
}

export class UpdateQuestionDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  number?: number

  @IsOptional()
  @IsEnum(QuestionType)
  type?: QuestionType

  @IsOptional()
  @IsString()
  content?: string

  @IsOptional()
  @IsString()
  imageUrl?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  maxScore?: number

  @IsOptional()
  @IsString()
  explanation?: string
}
