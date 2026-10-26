import { Module } from "@nestjs/common";
import { AssignmentController } from "./assignment.controller";
import { AssignmentUseCase } from "src/aplication/use-cases/panelbus/CashRegister/Assignment/Assignment.use-case";
import { PrismaAssignmentRepository } from "src/infrastructure/persistence/prisma/panelbus/cash-register/Assignment/PrismaAssignment.repository";

@Module({
    controllers: [AssignmentController],
    providers: [AssignmentUseCase,PrismaAssignmentRepository]
})
export class PanelBusAssignmentModule { }