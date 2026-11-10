import { Module } from '@nestjs/common';
import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { AppChatModule } from 'src/presentation/rest/app/chat/app.chat.module';
import { ChatController } from 'src/presentation/rest/app/chat/chat.controller';
import { PresenceModule } from '../presence/presence.module';
import { ChatGateway } from './chat-gateway';

@Module({
  imports: [
    PresenceModule, AppChatModule,JwtConfigModule
  ],
  controllers: [ChatController],
  providers: [ChatGateway],
  exports: [ChatGateway],
})
export class ChatGatewayModule { }
