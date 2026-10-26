import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SftpService } from './ftp.service';

@Module({
  imports: [ConfigModule],
  providers: [SftpService],
  exports: [SftpService],
})
export class FtpModule {}
