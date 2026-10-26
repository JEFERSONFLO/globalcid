import { Module } from "@nestjs/common";
import { PostController } from "./post.controller";
import { PostUseCase } from "src/aplication/use-cases/panelbus/CompanyTenant/post/post.use-case";
import { PrismaPostRepository } from "src/infrastructure/persistence/prisma/panelbus/company-tenant/post/post.repository";
import { HttpModule } from "@nestjs/axios";
import { PanelBusProvisorModule } from "../facturadorprovisor/pabel-bus.provisor.module";


@Module({
    imports: [HttpModule, PanelBusProvisorModule],
    controllers: [PostController],
    providers: [PostUseCase, PrismaPostRepository]
})
export class PanelBusPostModule { }