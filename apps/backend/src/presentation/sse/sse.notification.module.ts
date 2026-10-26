import { Module } from "@nestjs/common";
import { NotificationController } from "./notification.controller";
import { SseService } from "src/infrastructure/services/sse/sse-notification.service";

@Module({
  controllers: [NotificationController],
  providers: [SseService],
  exports: [SseService],
})
export class NotificationModule {}