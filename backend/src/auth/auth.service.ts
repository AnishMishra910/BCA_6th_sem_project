import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CreateUserDto } from './dto/create-user-dto';
import { PrismaService } from '../config/prisma/prisma.service';

import * as bcrypt from 'bcrypt';
import { ApiResponse } from '../common/interfaces/api-response.interface';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtService } from '@nestjs/jwt';
import { handleErrors } from '../utils';


@Injectable()
export class AuthService {

    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService
    ) { }

    async register(createUserDTO: CreateUserDto): Promise<ApiResponse> {
        try {
            const { email } = createUserDTO;


            //We allow this while testing the app
            // if (createUserDTO.role === "STAFF" || createUserDTO.role === "ADMIN") {
            //     throw new ForbiddenException("You cannot register as a STAFF or ADMIN");
            // }

            const existingUser = await this.prisma.user.findUnique({
                where: { email }
            });

            if (existingUser) {
                console.log(existingUser)
                throw new ConflictException("Email already Registered")
            }

            const hashedPassword = await this.hashPassword(createUserDTO.password);
            const newUser = await this.prisma.user.create({
                data: {
                    ...createUserDTO,
                    password: hashedPassword
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    created_at: true,

                }
            });
            return {
                success: true,
                message: "User created Successfully",
                data: newUser
            }
        } catch (error) {
            return handleErrors(error)
        }
    }

    async login(loginUserDto: LoginUserDto): Promise<ApiResponse> {
        try {
            const { email } = loginUserDto;
            const existingUser = await this.prisma.user.findUnique({ where: { email } });

            if (!existingUser) {
                throw new BadRequestException("Email with this user doesn't exists");
            }

            const validatePassword = await this.validatePassword(loginUserDto.password, existingUser.password);

            if (!validatePassword) {
                throw new UnauthorizedException("Invalid Email or Password");
            }

            //build payload
            const payload = {
                sub: existingUser.id,
                email: existingUser.email,
                role: existingUser.role
            };

            const access_token = await this.jwtService.signAsync(payload);

            const decoded = this.jwtService.decode(access_token) as any;


            const refresh_token = await this.jwtService.signAsync(payload, { expiresIn: "7d" });

            await this.prisma.user.update({
                where: { id: existingUser.id },
                data: { refreshToken: await bcrypt.hash(refresh_token, 10) }
            })

            return {
                success: true,
                message: "User Logged In Successfully",
                data: {
                    role: existingUser.role,
                    access_token: access_token,
                    refresh_token: refresh_token
                }
            }

        } catch (error) {
            return handleErrors(error)
        }

    }

    async listStaffMembers(): Promise<ApiResponse> {
        try {
            const staff = await this.prisma.user.findMany({
                where: { role: Role.STAFF },
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
                orderBy: { name: 'asc' },
            });
            return {
                success: true,
                message: 'Staff members fetched successfully',
                data: staff,
            };
        } catch (error) {
            return handleErrors(error);
        }
    }

    async createStaff(createStaffData: CreateUserDto): Promise<ApiResponse> {
        try {

            const existingStaff = await this.prisma.user.findFirst({ where: { email: createStaffData.email } })

            if (existingStaff) {
                throw new ForbiddenException("The Staff with the same email already exists");
            }

            const hashedPassword = await this.hashPassword(createStaffData.password);

            const newStaff = await this.prisma.user.create({
                data: {
                    ...createStaffData,
                    role: "STAFF",
                    password: hashedPassword
                }
            })

            return {
                success: true,
                message: "Staff created Successfully",
                data: newStaff
            }
        } catch (error) {
            return handleErrors(error)
        }
    }

    async hashPassword(password: string): Promise<string> {
        const saltRounds = 10;
        return bcrypt.hash(password, saltRounds);
    }


    async validatePassword(
        plainPassword: string,
        hashedPassword: string,
    ): Promise<boolean> {
        return bcrypt.compare(plainPassword, hashedPassword);
    }

}
