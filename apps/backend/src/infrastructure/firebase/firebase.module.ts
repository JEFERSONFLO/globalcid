// src/shared/firebase/firebase.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { FirebaseService } from './firebase.service';
import { FirebaseAdminProvider } from './firebase.provider';

@Module({
    imports: [ConfigModule],
    providers: [FirebaseAdminProvider, FirebaseService],
    exports: [FirebaseService],
})
export class FirebaseModule { }
