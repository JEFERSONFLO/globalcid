import { Module } from "@nestjs/common";
import { CreditsController } from "./credits.controller";
import { CreditsUseCase } from "src/aplication/use-cases/app/credits/credits.use-case";
import { PrismaCreditsRepository } from "src/infrastructure/persistence/credits/credits.repository";

@Module({
    controllers:[CreditsController],
    providers:[CreditsUseCase,PrismaCreditsRepository]
})
export class AppCreditModule{}