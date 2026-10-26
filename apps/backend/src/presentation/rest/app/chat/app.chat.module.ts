import { Module } from "@nestjs/common";
import { ChatController } from "./chat.controller";
import { ChatUseCase } from "src/aplication/use-cases/app/Chat/Chat.use-case";
import { PrismaChatRepository } from "src/infrastructure/persistence/prisma/app/chat/chat.repository";
import { FirebaseModule } from "src/infrastructure/firebase/firebase.module";

@Module({
    imports: [FirebaseModule],
    controllers: [ChatController],
    providers: [ChatUseCase, PrismaChatRepository],
    exports: [ChatUseCase,PrismaChatRepository]
})
export class AppChatModule { }