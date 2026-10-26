import { Injectable } from '@nestjs/common';
import { PrismaAssignmentRepository } from 'src/infrastructure/persistence/prisma/panelbus/cash-register/Assignment/PrismaAssignment.repository';

@Injectable()
export class AssignmentUseCase {
  constructor(private readonly assignamentrepo: PrismaAssignmentRepository) { }

  async assignmentAll(accountId: string) {
    return this.assignamentrepo.assignmentAll(accountId);
  }
  async assignmentById(id: string, accountId: string) {
    return this.assignamentrepo.assignmentById(id, accountId);
  }
  async assignmentTerminal(userId: string, terminalId: string, accountId: string) {
    return this.assignamentrepo.assignmentTerminal(userId, terminalId, accountId);
  }
  async updateassignmentTerminal(id: string, userId: string, terminalId: string, accountId: string) {
    return this.assignamentrepo.updateassignmentTerminal(id, userId, terminalId, accountId);
  }

  async assignmentCash(id: string, userId: string, cashId: string, accountId: string) {
    return this.assignamentrepo.assignmentCash(id, userId, cashId, accountId);
  }
}
