import { Module } from "@nestjs/common";
import { ScoreController } from "./score.controller";
import { ScoreUseCase } from "src/aplication/use-cases/app/score/score.use-case";
import { PrismaScoreRepository } from "src/infrastructure/persistence/prisma/app/score/score.repository";

@Module({
    controllers: [ScoreController],
    providers: [ScoreUseCase, PrismaScoreRepository]
})
export class AppScoreModule { }