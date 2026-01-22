import { Module } from '@nestjs/common'
import { OnlineTestController } from './online-test.controller'
import { OnlineTestService } from './online-test.service'

@Module({
  controllers: [OnlineTestController],
  providers: [OnlineTestService],
  exports: [OnlineTestService],
})
export class OnlineTestModule {}
