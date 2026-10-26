import { Module } from '@nestjs/common';
import { FileUploadService } from './fileUploadService';
import { SftpService } from '../Ftp/ftp.service';
import { ObjectStorageModule } from '../object-storage/object-storage.module';

@Module({
  imports: [ObjectStorageModule],
  providers: [FileUploadService, SftpService],
  exports: [FileUploadService],
})
export class FileUploadModule { }
