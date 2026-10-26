import { Module } from "@nestjs/common";
import { NotificationsController } from "./notifications.controller";
import { FirebaseModule } from "src/infrastructure/firebase/firebase.module";
import { NotificationUseCase } from "src/aplication/use-cases/app/notification/notification.use-case";

@Module({
    imports:[FirebaseModule],
    controllers:[NotificationsController],
    providers:[NotificationUseCase]
})
export class AppNotification {}