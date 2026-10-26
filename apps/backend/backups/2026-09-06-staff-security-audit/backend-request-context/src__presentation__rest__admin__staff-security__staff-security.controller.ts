import { Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { StaffAuditQueryDto, StaffSecurityQueryDto } from 'src/aplication/dtos/admin/staff-security/staff-security.dto';
import { StaffSecurityUseCase } from 'src/aplication/use-cases/admin/staff-security/staff-security.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';
import { AdminAuthContext } from 'src/presentation/rest/common/guards/admin/admin-auth-context';
@Controller('admin/staff-security')
export class StaffSecurityController {
  constructor(private readonly useCase: StaffSecurityUseCase) {}
  @AdminAuthorized('view_staff_sessions') @Get('sessions') listSessions(@Query() q: StaffSecurityQueryDto) { return this.useCase.listSessions(q); }
  @AdminAuthorized('manage_staff_sessions') @Delete('sessions/:sessionId') revokeSession(@CurrentAdmin() a: AdminAuthContext, @Param('sessionId', ParseUUIDPipe) id: string) { return this.useCase.revokeSession(a.id, id); }
  @AdminAuthorized('manage_staff_sessions') @Post('accounts/:accountId/revoke-sessions') revokeAccountSessions(@CurrentAdmin() a: AdminAuthContext, @Param('accountId', ParseUUIDPipe) id: string) { return this.useCase.revokeAccountSessions(a.id, id); }
  @AdminAuthorized('view_staff_audit') @Get('audit-logs') listAuditLogs(@Query() q: StaffAuditQueryDto) { return this.useCase.listAuditLogs(q); }
}
