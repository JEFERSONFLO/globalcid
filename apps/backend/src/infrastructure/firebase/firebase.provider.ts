

import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';


import {
  initializeApp,
  cert,
  getApps,
  App,
  ServiceAccount,
} from 'firebase-admin/app';

export const FirebaseAdminProvider: Provider = {
  provide: 'FIREBASE_ADMIN',
  useFactory: (configService: ConfigService): App => {
    const serviceAccount: ServiceAccount = {
      projectId: configService.get<string>('FIREBASE_PROJECT_ID'),
      privateKey: configService
        .get<string>('FIREBASE_PRIVATE_KEY')
        ?.replace(/\\n/g, '\n'),
      clientEmail: configService.get<string>('FIREBASE_CLIENT_EMAIL'),
    };

    if (getApps().length > 0) {
      return getApps()[0];
    }

    return initializeApp({
      credential: cert(serviceAccount),
    });
  },
  inject: [ConfigService],
};


/* import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { ServiceAccount } from 'firebase-admin';
import { Provider } from '@nestjs/common';

export const FirebaseAdminProvider: Provider = {
  provide: 'FIREBASE_ADMIN',
  useFactory: (configService: ConfigService) => {
    const serviceAccount: ServiceAccount = {
      projectId: configService.get<string>('FIREBASE_PROJECT_ID'),
      privateKey: configService.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n'),
      clientEmail: configService.get<string>('FIREBASE_CLIENT_EMAIL'),
    };

    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    }

    return admin;
  },
  inject: [ConfigService],
};
 */
