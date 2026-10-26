import { Injectable } from '@nestjs/common';
import { StaffAuditQueryDto, StaffSecurityQueryDto } from 'src/aplication/dtos/admin/staff-security/staff-security.dto';
import { PrismaStaffSecurityRepository } from 'src/infrastructure/persistence/prisma/admin/staff-security/prisma-staff-security.repository';
@Injectable() export class StaffSecurityUseCase { constructor(private readonly repository: PrismaStaffSecurityRepository) {} listSessions(q: StaffSecurityQueryDto) { return this.repository.listSessions(q); } revokeSession(a: string, s: string) { return this.repository.revokeSession(a, s); } revokeAccountSessions(a: string, id: string) { return this.repository.revokeAccountSessions(a, id); } listAuditLogs(q: StaffAuditQueryDto) { return this.repository.listAuditLogs(q); } }
