import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validate } from './config/env-validation';
import { PrismaModule } from './config/prisma/prisma.module';
import { ComplaintsModule } from './complaints/complaints.module';
import { AssignmentsModule } from './assignments/assignments.module';
import { FeedbackModule } from './feedback/feedback.module';
import { UploadsModule } from './uploads/uploads.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { CategoryModule } from './category/category.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_GUARD } from '@nestjs/core';
import { createKeyv } from '@keyv/redis';
import { CacheTagModule } from './config/caching/cache.module';
import { EventsGateway } from './events/events.gateway';


@Module({

  imports: [
    CacheTagModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60 * 1000, // 1 minute
        limit: 30,
      }
    ]),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL');
        const store = createKeyv(redisUrl)
        return {
          store: store,
          ttl: 10 * 60 * 1000,
        };
      },
      isGlobal: true
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      validate
    }),
    PrismaModule,
    AuthModule,
    ComplaintsModule,
    AssignmentsModule,
    FeedbackModule,
    UploadsModule,
    AnalyticsModule,
    CategoryModule,
  ],
  controllers: [AppController],
  providers: [AppService, {
    provide: APP_GUARD,
    useClass: ThrottlerGuard
  }, EventsGateway],
})

export class AppModule { }
