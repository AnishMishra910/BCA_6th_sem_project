

import { ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt";
import { AuthGuard } from "@nestjs/passport";

export class JwtAuthGuard extends AuthGuard("jwt") {

    handleRequest<TUser = any>(err: any, user: any, info: any, context: ExecutionContext, status?: any): TUser {
        // Token missing
        if (!user && !info) {
            throw new UnauthorizedException("Authorization token missing")
        }

        //Token expired
        if (info instanceof TokenExpiredError) {
            throw new UnauthorizedException("JWT token has expired")
        }

        //Invalid token

        if (info instanceof JsonWebTokenError) {
            throw new UnauthorizedException("Invalid JWT Token")
        }

        //other errors
        if (err) {
            throw err;
        }

        if (!user) {
            throw new UnauthorizedException("Unauthorized")
        }

        return user;


    }
}