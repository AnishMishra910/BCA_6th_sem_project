import { Module } from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { ComplaintsController } from './complaints.controller';
import { AuthModule } from '../auth/auth.module';
import { UploadsModule } from '../uploads/uploads.module';
import { ComplaintsGateway } from './complaints.gateway';
import { ComplaintsRealTimeService } from './complaints.realtime.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [AuthModule, UploadsModule],
  controllers: [ComplaintsController],
  providers: [ComplaintsService, ComplaintsGateway, ComplaintsRealTimeService, JwtService],
  exports: [ComplaintsRealTimeService],
})
export class ComplaintsModule { }
