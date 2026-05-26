import { Body, Controller, Get, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-user-dto';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../config/prisma/prisma.service';
import * as bcrypt from "bcrypt"
import { LoginUserDto } from './dto/login-user.dto';
import { handleErrors } from '../utils';
import { Role } from '@prisma/client';
import { Roles } from './decorators/roles.decorator';
import { JwtAuthGuard } from './guards/jwt-auth-guard';
import { RolesGuard } from './guards/roles-guard';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { LoginThrottlerGuard } from './guards/login-throttler.guard';

@ApiBearerAuth("Authorization")
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService
  ) { }

  @Post("/register")
  createUser(
    @Body()
    createUserDto: CreateUserDto
  ) {
    // console.log(createUserDto)
    console.log("DB URL:", process.env.DATABASE_URL);

    return this.authService.register(createUserDto);
  }

  @UseGuards(LoginThrottlerGuard)
  @Post("/login")
  loginUser(
    @Body()
    loginUserDto: LoginUserDto
  ) {
    return this.authService.login(loginUserDto)
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get("/staff")
  listStaffMembers() {
    return this.authService.listStaffMembers();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post("/create-staff")
  createStaff(
    @Body() createStaffData: CreateUserDto
  ) {
    return this.authService.createStaff(createStaffData)
  }

  @Post("/refresh")
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    try {
      const token = refreshTokenDto.refresh_token;
      const payload = await this.jwtService.verifyAsync(token);

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub }
      });

      const valid = await bcrypt.compare(token, user?.refreshToken ?? "");

      console.log("isvalid", valid)



      if (!user || !valid) {
        throw new UnauthorizedException("Refresh Token is not valid");
      }

      // ✅ FIX: Create a fresh payload without 'iat' and 'exp'
      const newPayload = {
        sub: user.id,
        email: user.email,
        role: user.role
      };

      return {
        access_token: this.jwtService.sign(newPayload)
      }

    } catch (error) {
      return handleErrors(error)
    }


  }


}
