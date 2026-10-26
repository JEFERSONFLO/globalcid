import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PERMISSION_KEY } from "src/presentation/rest/common/decorators/panelbus/require-permission.decorator";
import { hasPermissionBus } from "src/utils/admin-utils";

@Injectable()
export class PermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const permission = this.reflector.getAllAndOverride<string>(
            PERMISSION_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (!permission) return true;

        const req = context.switchToHttp().getRequest();
        const adminId = req.user.id;

        const result = await hasPermissionBus(adminId, permission);

        if (!result.allowed) {
            throw new ForbiddenException(result.message);
        }

        return true;
    }
}