import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, StaffAuditAction } from 'generated/prisma/client';
import { StaffAuditQueryDto, StaffSecurityQueryDto } from 'src/aplication/dtos/admin/staff-security/staff-security.dto';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaStaffSecurityRepository {
  async listSessions(query: StaffSecurityQueryDto) {
    const search = query.search?.trim();
    const where: Prisma.StaffSessionWhereInput = {
      is_active: true,
      ...(query.accountId ? { account_id: query.accountId } : {}),
      ...(query.from || query.to ? { created_at: { ...(query.from ? { gte: new Date(query.from) } : {}), ...(query.to ? { lte: new Date(`${query.to}T23:59:59.999Z`) } : {}) } } : {}),
      ...(search ? { account: { OR: [{ email: { contains: search, mode: 'insensitive' } }, { staffUser: { is: { firstName: { contains: search, mode: 'insensitive' } } } }, { staffUser: { is: { lastName: { contains: search, mode: 'insensitive' } } } }] } } : {}),
    };
    const [data, total] = await Promise.all([
      prisma.staffSession.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: { created_at: 'desc' }, select: { id: true, account_id: true, created_at: true, expires_at: true, is_active: true, account: { select: { email: true, staffUser: { select: { firstName: true, lastName: true } } } }, loginLog: { select: { ip_address: true, device_os: true, browser_name: true, browser_version: true } } } }),
      prisma.staffSession.count({ where }),
    ]);
    return { data, meta: { total, page: query.page, limit: query.limit } };
  }
  async revokeSession(actorId: string, sessionId: string, currentSessionId: string, context: { ipAddress?: string; userAgent?: string }) {
    return prisma.$transaction(async (tx) => {
      const session = await tx.staffSession.findFirst({ where: { id: sessionId, is_active: true }, select: { id: true, account_id: true } });
      if (!session) throw new NotFoundException('STAFF_SESSION_NOT_FOUND');
      await tx.staffSession.update({ where: { id: session.id }, data: { is_active: false } });
      await tx.staffAuditLog.create({ data: { actor_account_id: actorId, target_account_id: session.account_id, action: StaffAuditAction.SESSION_REVOKED, ip_address: context.ipAddress, user_agent: context.userAgent } });
      return { revokedCount: 1, revokedCurrentSession: session.id === currentSessionId };
    });
  }
  async revokeAccountSessions(actorId: string, accountId: string, currentSessionId: string, context: { ipAddress?: string; userAgent?: string }) {
    return prisma.$transaction(async (tx) => {
      const account = await tx.staffAccount.findUnique({ where: { id: accountId }, select: { id: true } });
      if (!account) throw new NotFoundException('STAFF_ACCOUNT_NOT_FOUND');
      const currentSession = await tx.staffSession.findFirst({ where: { id: currentSessionId, account_id: accountId, is_active: true }, select: { id: true } });
      const result = await tx.staffSession.updateMany({ where: { account_id: accountId, is_active: true }, data: { is_active: false } });
      await tx.staffAuditLog.create({ data: { actor_account_id: actorId, target_account_id: accountId, action: StaffAuditAction.ALL_SESSIONS_REVOKED, ip_address: context.ipAddress, user_agent: context.userAgent } });
      return { revokedCount: result.count, revokedCurrentSession: Boolean(currentSession) };
    });
  }
  async listAuditLogs(query: StaffAuditQueryDto) {
    const where = {
      ...(query.actorId ? { actor_account_id: query.actorId } : {}),
      ...(query.targetId ? { target_account_id: query.targetId } : {}),
      ...(query.action ? { action: query.action as StaffAuditAction } : {}),
      ...(query.from || query.to
        ? {
            created_at: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(`${query.to}T23:59:59.999Z`) } : {}),
            },
          }
        : {}),
    };
    const [data, total] = await Promise.all([prisma.staffAuditLog.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: { created_at: 'desc' }, select: { id: true, action: true, created_at: true, ip_address: true, user_agent: true, actor: { select: { email: true } }, target: { select: { email: true } } } }), prisma.staffAuditLog.count({ where })]);
    return { data, meta: { total, page: query.page, limit: query.limit } };
  }
}
