import { Platform } from 'generated/prisma/client';

export interface ICreateAppVersion {
  platform: Platform;
  version: string;
  buildNumber?: number;
  changelog?: string;
  apkUrl?: string;
  iosUrl?: string;
  webUrl?: string;
  mandatory?: boolean;
  apkFileName?: string;
}
