import { CanActivate, ExecutionContext, ForbiddenException, Injectable, } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { ROLES_KEY } from "../decorators/roles.decorator";
import { Role } from "@prisma/client";


@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);

        if (!requiredRoles) return true;

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            console.error('RolesGuard: No user found on request. Is JwtAuthGuard applied?');
            return false;
        }

        // 2. Check if the role matches
        const hasRole = requiredRoles.includes(user.role);


        if (!hasRole) {
            // Optional: throw a specific error that your filter can catch
            throw new ForbiddenException(`User role ${user.role} does not have access to this resource`);
        }


        return true;
    }
}