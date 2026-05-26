import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { RolesGuard } from '../auth/guards/roles-guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiOperation } from '@nestjs/swagger';
import { TrendsParams } from './dto/trends-param.dto';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) { }

  @ApiOperation({
    summary: "Get Overview of the complaints"
  })
  @Roles(Role.ADMIN)
  @Get("/dashboard/overview")
  getStats() {
    return this.analyticsService.getOverview();
  }

  @ApiOperation({
    summary: "Get status metrics for the complaints"
  })
  @Roles(Role.ADMIN)
  @Get("/dashboard/status-metrics")
  getStatusMetrics() {
    return this.analyticsService.getStatusMetrics()
  }

  @ApiOperation({
    summary: "Get priority  metrics for the status"
  })
  @Roles(Role.ADMIN)
  @Get("/dashboard/priority-metrics")
  getPriorityMetrics() {
    return this.analyticsService.getPriorityMetrics()
  }

  @Roles(Role.ADMIN)
  @Get("/dashboard/staff-performance")
  getStaffPerformanceMetrics() {
    return this.analyticsService.getStaffPerformanceMetrics();
  }

  @Roles(Role.ADMIN)
  @Get("/dashboard/trends")
  getTimeBasedCharts(@Query() trendParams: TrendsParams) {
    return this.analyticsService.getTimeBasedCharts(trendParams);
  }

  @Roles(Role.ADMIN)
  @Get("/dashboard/complaints-by-category")
  getComplaintTrends() {
    return this.analyticsService.getComplaintsByCategory();
  }

}
