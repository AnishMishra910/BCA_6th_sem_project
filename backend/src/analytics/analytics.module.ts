import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsGateway } from './analytics.gateway';
import { AnalyticsRealTimeService } from './analytics.realtime.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService, AnalyticsGateway, AnalyticsRealTimeService, JwtService],
})
export class AnalyticsModule { }
