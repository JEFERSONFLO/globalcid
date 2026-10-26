import { Module } from "@nestjs/common";
import { MetricasAdminController } from "./metricas.admin.controller";
import { MetricasAdminUseCase } from "src/aplication/use-cases/admin/Metricas/Metricas.admin.use-case";

@Module({
    controllers: [MetricasAdminController],
    providers: [MetricasAdminUseCase]
})
export class AdminMetricasModule { }