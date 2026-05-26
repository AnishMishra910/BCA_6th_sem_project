import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from "../interfaces/jwt-payload-interface";

export const GetUser = createParamDecorator(
    (data: keyof JwtPayload | undefined, ctx: ExecutionContext): JwtPayload => {
        const request = ctx.switchToHttp().getRequest();
        const user = request.user;

        //if a specific property is requested (e.g. @GetUser("email"))
        return data ? user?.[data] : user;
    },
);