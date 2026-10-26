import { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { csrfMiddleware } from './csrf.middleware';

export function setupMiddlewares(app: INestApplication): void {
  app.use(helmet());
  app.use(cookieParser());
  app.use(csrfMiddleware);
}
