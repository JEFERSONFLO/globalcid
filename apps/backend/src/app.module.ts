import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AuthModule } from './presentation/rest/auth.module';
import { SystemModule } from './presentation/rest/system.module';
import { ChatGatewayModule } from './presentation/websocket/chat/chat-gateway.module';
import { PresenceModule } from './presentation/websocket/presence/presence.module';
import { NotificationModule } from './presentation/sse/sse.notification.module';
import { validateJwtEnvironment } from './config/env/jwt-secret.config';
import { ObjectStorageModule } from './infrastructure/object-storage/object-storage.module';
import { AssetLocatorInterceptor } from './infrastructure/object-storage/asset-locator.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateJwtEnvironment,
    }),
    ObjectStorageModule,
    AuthModule, SystemModule,
    PresenceModule, NotificationModule,
    ChatGatewayModule,
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 10000, // 10 segundos
          limit: 90,
        },
      ],
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AssetLocatorInterceptor,
    },
  ],
})
export class AppModule { }
