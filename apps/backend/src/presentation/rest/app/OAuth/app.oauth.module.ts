import { Module } from "@nestjs/common";
import { AuhMercadoPagoController } from "./oauth.mercado.pago.controller";
import {OauthMercadoPagoUseCase } from "src/aplication/use-cases/app/OAuth/oauth.mercado.pago.use-case";
import { PrismaOauthMercadoPagoRepository } from "src/infrastructure/persistence/prisma/app/Oauth/oauth.mercado.pago.repository";

@Module({
    controllers:[AuhMercadoPagoController],
    providers:[OauthMercadoPagoUseCase,PrismaOauthMercadoPagoRepository]
})
export class AppOauthModule{}