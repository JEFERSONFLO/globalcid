import { forwardRef, Module } from '@nestjs/common';
import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { PresenceService } from 'src/infrastructure/services/socket/presence.service';
import { AppChatModule } from 'src/presentation/rest/app/chat/app.chat.module';
import { AuthModule } from 'src/presentation/rest/auth.module';
import { PresenceModule } from '../presence/presence.module';
import { ChatGateway } from './chat-gateway';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    PresenceModule, AppChatModule,JwtConfigModule
  ],
  providers: [ChatGateway, PresenceService],
  exports: [ChatGateway],
})
export class ChatGatewayModule { }
