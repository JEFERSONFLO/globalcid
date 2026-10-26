import { Readable } from 'stream';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { BadRequestException } from '@nestjs/common';
import { SftpService } from './ftp.service';

describe('SftpService storage selection', () => {
  const stream = () => Readable.from(Buffer.from('image'));

  const createSubject = (enabled: string) => {
    const config = {
      get: jest.fn((key: string) => (key === 'SFTP_ENABLED' ? enabled : undefined)),
    };
    const service = new SftpService(config as any);

    jest.spyOn(service as any, 'uploadLocal').mockResolvedValue({ storage: 'local' });
    jest.spyOn(service as any, 'uploadViaSftp').mockResolvedValue({ storage: 'sftp' });

    return service;
  };

  it('uses local storage when SFTP_ENABLED is false', async () => {
    const service = createSubject('false');

    await expect(
      service.uploadFile(stream(), '/Files/User/account-1', 'avatar.png'),
    ).resolves.toEqual({ storage: 'local' });
  });

  it('uses SFTP storage when SFTP_ENABLED is true', async () => {
    const service = createSubject('true');

    await expect(
      service.uploadFile(stream(), '/Files/User/account-1', 'avatar.png'),
    ).resolves.toEqual({ storage: 'sftp' });
  });

  it('rejects a local directory that escapes the uploads root', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ftp-service-'));
    const cwd = jest.spyOn(process, 'cwd').mockReturnValue(root);
    const config = { get: jest.fn(() => 'false') };
    const service = new SftpService(config as any);

    try {
      await expect(service.uploadFile(stream(), '../outside', 'avatar.png')).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(fs.existsSync(path.join(root, 'outside', 'avatar.png'))).toBe(false);
    } finally {
      cwd.mockRestore();
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
