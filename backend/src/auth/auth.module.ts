import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './guards/jwt-strategy';
import { RolesGuard } from './guards/roles-guard';
import { JwtConfigModule } from './guards/jwt-config.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtConfigModule
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, RolesGuard],
  exports: [
    PassportModule,
    RolesGuard,
  ]

})
export class AuthModule { }
