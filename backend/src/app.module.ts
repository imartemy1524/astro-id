import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { PrismaModule } from './prisma'
import { AuthModule } from './modules/auth'
import { OlympiadModule } from './modules/olympiad'
import { VenueModule } from './modules/venue'
import { ParticipantModule } from './modules/participant'
import { SubmissionModule } from './modules/submission'
import { ReviewModule } from './modules/review'
import { AppealModule } from './modules/appeal'
import { OnlineTestModule } from './modules/online-test'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    OlympiadModule,
    VenueModule,
    ParticipantModule,
    SubmissionModule,
    ReviewModule,
    AppealModule,
    OnlineTestModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
