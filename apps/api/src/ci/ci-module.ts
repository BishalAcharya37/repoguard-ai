import { Module } from '@nestjs/common';
import { JobsModule } from '../jobs/jobs.module';
import { CiController } from './ci.controller';
import { CiService } from './ci.service';

@Module({
  imports: [JobsModule],
  controllers: [CiController],
  providers: [CiService],
})
export class CiModule {}
