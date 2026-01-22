import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common'
import { OlympiadService } from './olympiad.service'
import { CreateOlympiadDto, UpdateOlympiadDto, CreateRoundDto, CreateTaskDto } from './dto'
import { JwtAuthGuard, RolesGuard, Roles } from '../auth'
import { UserRole } from '@prisma/client'

@Controller('olympiads')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OlympiadController {
  constructor(private olympiadService: OlympiadService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateOlympiadDto) {
    return this.olympiadService.create(dto)
  }

  @Get()
  findAll() {
    return this.olympiadService.findAll()
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.olympiadService.findOne(id)
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateOlympiadDto) {
    return this.olympiadService.update(id, dto)
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.olympiadService.remove(id)
  }

  @Post(':id/rounds')
  @Roles(UserRole.ADMIN)
  createRound(@Param('id') id: string, @Body() dto: CreateRoundDto) {
    return this.olympiadService.createRound(id, dto)
  }

  @Get(':id/rounds')
  getRounds(@Param('id') id: string) {
    return this.olympiadService.getRounds(id)
  }

  @Get(':id/stats')
  getStats(@Param('id') id: string) {
    return this.olympiadService.getStats(id)
  }

  @Get('rounds/:roundId')
  getRound(@Param('roundId') roundId: string) {
    return this.olympiadService.getRound(roundId)
  }

  @Delete('rounds/:roundId')
  @Roles(UserRole.ADMIN)
  deleteRound(@Param('roundId') roundId: string) {
    return this.olympiadService.deleteRound(roundId)
  }

  @Post('rounds/:roundId/tasks')
  @Roles(UserRole.ADMIN)
  createTask(@Param('roundId') roundId: string, @Body() dto: CreateTaskDto) {
    return this.olympiadService.createTask(roundId, dto)
  }

  @Get('rounds/:roundId/tasks')
  getTasks(@Param('roundId') roundId: string) {
    return this.olympiadService.getTasks(roundId)
  }

  @Delete('tasks/:taskId')
  @Roles(UserRole.ADMIN)
  deleteTask(@Param('taskId') taskId: string) {
    return this.olympiadService.deleteTask(taskId)
  }
}
