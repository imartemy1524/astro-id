import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common'
import { OnlineTestService } from './online-test.service'
import { CreateQuestionDto, UpdateQuestionDto, CreateOnlineRoundSettingsDto, UpdateOnlineRoundSettingsDto, SubmitAnswerDto, SubmitSubquestionAnswerDto, SubmitAllAnswersDto } from './dto'
import { JwtAuthGuard, JwtParticipantGuard, RolesGuard, Roles, CurrentUser } from '../auth'
import { UserRole } from '@prisma/client'

@Controller('online-tests')
export class OnlineTestController {
  constructor(private onlineTestService: OnlineTestService) {}

  // =====================
  // Round Settings (Admin/Organizer)
  // =====================

  @Post('rounds/:roundId/settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  createOrUpdateSettings(
    @Param('roundId') roundId: string,
    @Body() dto: CreateOnlineRoundSettingsDto,
  ) {
    return this.onlineTestService.createOrUpdateSettings(roundId, dto)
  }

  @Get('rounds/:roundId/settings')
  @UseGuards(JwtAuthGuard)
  getSettings(@Param('roundId') roundId: string) {
    return this.onlineTestService.getSettings(roundId)
  }

  @Post('rounds/:roundId/publish-results')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  publishResults(@Param('roundId') roundId: string) {
    return this.onlineTestService.publishResults(roundId)
  }

  // =====================
  // Questions (Admin/Organizer)
  // =====================

  @Post('rounds/:roundId/questions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  createQuestion(
    @Param('roundId') roundId: string,
    @Body() dto: CreateQuestionDto,
  ) {
    return this.onlineTestService.createQuestion(roundId, dto)
  }

  @Get('rounds/:roundId/questions')
  @UseGuards(JwtAuthGuard)
  getQuestions(@Param('roundId') roundId: string) {
    return this.onlineTestService.getQuestions(roundId)
  }

  @Get('questions/:questionId')
  @UseGuards(JwtAuthGuard)
  getQuestion(@Param('questionId') questionId: string) {
    return this.onlineTestService.getQuestion(questionId)
  }

  @Put('questions/:questionId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  updateQuestion(
    @Param('questionId') questionId: string,
    @Body() dto: UpdateQuestionDto,
  ) {
    return this.onlineTestService.updateQuestion(questionId, dto)
  }

  @Delete('questions/:questionId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  deleteQuestion(@Param('questionId') questionId: string) {
    return this.onlineTestService.deleteQuestion(questionId)
  }

  // =====================
  // Question Options (Admin/Organizer)
  // =====================

  @Post('questions/:questionId/options')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  addOption(
    @Param('questionId') questionId: string,
    @Body() dto: { label: string; content: string; imageUrl?: string; isCorrect: boolean },
  ) {
    return this.onlineTestService.addOption(questionId, dto)
  }

  @Put('options/:optionId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  updateOption(
    @Param('optionId') optionId: string,
    @Body() dto: { label?: string; content?: string; imageUrl?: string; isCorrect?: boolean },
  ) {
    return this.onlineTestService.updateOption(optionId, dto)
  }

  @Delete('options/:optionId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  deleteOption(@Param('optionId') optionId: string) {
    return this.onlineTestService.deleteOption(optionId)
  }

  // =====================
  // Participant Endpoints
  // =====================

  @Get('rounds/:roundId/my-settings')
  @UseGuards(JwtParticipantGuard)
  getSettingsForParticipant(@Param('roundId') roundId: string) {
    return this.onlineTestService.getSettings(roundId)
  }

  @Post('rounds/:roundId/start')
  @UseGuards(JwtParticipantGuard)
  startAttempt(
    @Param('roundId') roundId: string,
    @CurrentUser('id') participantId: string,
  ) {
    return this.onlineTestService.startAttempt(participantId, roundId)
  }

  @Get('rounds/:roundId/attempt')
  @UseGuards(JwtParticipantGuard)
  getAttempt(
    @Param('roundId') roundId: string,
    @CurrentUser('id') participantId: string,
  ) {
    return this.onlineTestService.getAttempt(participantId, roundId)
  }

  @Get('rounds/:roundId/my-questions')
  @UseGuards(JwtParticipantGuard)
  getQuestionsForParticipant(
    @Param('roundId') roundId: string,
    @CurrentUser('id') participantId: string,
  ) {
    return this.onlineTestService.getQuestionsForParticipant(participantId, roundId)
  }

  @Post('rounds/:roundId/answers')
  @UseGuards(JwtParticipantGuard)
  saveAnswer(
    @Param('roundId') roundId: string,
    @CurrentUser('id') participantId: string,
    @Body() dto: SubmitAnswerDto,
  ) {
    return this.onlineTestService.saveAnswer(participantId, roundId, dto)
  }

  @Post('rounds/:roundId/subquestion-answers')
  @UseGuards(JwtParticipantGuard)
  saveSubquestionAnswer(
    @Param('roundId') roundId: string,
    @CurrentUser('id') participantId: string,
    @Body() dto: SubmitSubquestionAnswerDto,
  ) {
    return this.onlineTestService.saveSubquestionAnswer(participantId, roundId, dto)
  }

  @Post('rounds/:roundId/submit')
  @UseGuards(JwtParticipantGuard)
  submitAttempt(
    @Param('roundId') roundId: string,
    @CurrentUser('id') participantId: string,
  ) {
    return this.onlineTestService.submitAttempt(participantId, roundId)
  }

  @Get('rounds/:roundId/results')
  @UseGuards(JwtParticipantGuard)
  getResults(
    @Param('roundId') roundId: string,
    @CurrentUser('id') participantId: string,
  ) {
    return this.onlineTestService.getResults(participantId, roundId)
  }

  // =====================
  // Admin Results View
  // =====================

  @Get('rounds/:roundId/all-results')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.JURY)
  getRoundResults(@Param('roundId') roundId: string) {
    return this.onlineTestService.getRoundResults(roundId)
  }
}
