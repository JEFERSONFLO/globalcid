import { Module } from "@nestjs/common";
import { AccountController } from "./delete.account.controller";
import { DeleteUseCase } from "src/aplication/use-cases/app/account/delete.use-case";
import { PrismaAccountRepository } from "src/infrastructure/persistence/prisma/app/account/account.repository";
import { EmailModule } from "src/infrastructure/email/email.module";

@Module({
  imports: [EmailModule],
  controllers: [AccountController],
  providers: [
    DeleteUseCase,
    PrismaAccountRepository,
  ],
  exports: [
    PrismaAccountRepository,
  ],
})
export class AppAccountModule {}