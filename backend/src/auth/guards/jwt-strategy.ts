import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt"
import { JwtPayload } from "../interfaces/jwt-payload-interface";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly config: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: config.get<string>('JWT_SECRET')!,
        })
    }

    // jwt.strategy.ts
    async validate(payload: JwtPayload): Promise<JwtPayload> {
        // Make sure 'role' is included in the object returned here
        return { sub: payload.sub, email: payload.email, role: payload.role };
    }
}