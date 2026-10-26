import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class PrismaAssignmentRepository {
  async assignmentAll(accountId: string) {
    return prisma.userAssignment.findMany({
      select: {
        id: true,
        companyUser: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            role: {
              select: {
                name: true,
              },
            },
          },
        },
        terminal: {
          select: {
            id: true,
            name: true,
          },
        },
        cashRegister: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        assignedCashRegisterAt: true,
        assignedTerminalAt: true,
      },
    });
  }

  async assignmentById(id: string, accountId: string) {
    const validation = await prisma.userAssignment.findUnique({
      where: { id },
    });
    if (!validation) {
      throw new NotFoundException('el usuario no existe.');
    }
    return prisma.userAssignment.findUnique({
      where: { id },
      select: {
        id: true,
        companyUser: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            role: {
              select: {
                name: true,
              },
            },
          },
        },
        terminal: {
          select: {
            id: true,
            name: true,
          },
        },
        cashRegister: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        assignedCashRegisterAt: true,
        assignedTerminalAt: true,
      },
    });
  }

  async assignmentTerminal(userId: string, terminalId: string, accountId: string) {
    const company = await AccountCompany(accountId);
    const terminal = await prisma.terminal.findFirst({
      where: { id: terminalId, companyTenantId: company.company.id, status: 'ACTIVE' },
    });
    if (!terminal) {
      throw new NotFoundException('La terminal no existe.');
    }
    return prisma.userAssignment.create({
      data: {
        terminalId,
        companyUserId: userId,
        assignedTerminalAt: new Date(),
      },
    });
  }

  async updateassignmentTerminal(
    id: string,
    userId: string,
    terminalId: string,
    accountId: string,
  ) {
    const company = await AccountCompany(accountId);
    const terminal = await prisma.terminal.findFirst({
      where: { id: terminalId, companyTenantId: company.company.id, status: 'ACTIVE' },
    });
    if (!terminal) {
      throw new NotFoundException('La terminal no existe.');
    }
    const validation = await prisma.userAssignment.findUnique({ where: { id: id } })
    if (!validation) { throw new NotFoundException("la asignación no existe.") }

    return prisma.userAssignment.update({
      where: { id },
      data: {
        terminalId
      }
    })
  }


  async assignmentCash(id: string, userId: string, cashId: string, accountId: string) {
    const company = await AccountCompany(accountId);
    const cashRegister = await prisma.cashRegister.findUnique({
      where: { id: cashId, terminal: { companyTenantId: company.company.id, status: 'ACTIVE' } },
    });
    if (!cashRegister) {
      throw new NotFoundException('La caja no existe.');
    }
    const validation = await prisma.userAssignment.findUnique({
      where: { id, companyUserId: userId, terminalId: cashRegister.terminalId },
    });
    if (!validation) {
      throw new ForbiddenException('El usuario esta registrado en la terminal de ese caejero');
    }
    return await prisma.userAssignment.update({
      where: { id, companyUserId: userId },
      data: {
        cashRegisterId: cashId,
        assignedCashRegisterAt: new Date(),
      },
    });
  }
}
