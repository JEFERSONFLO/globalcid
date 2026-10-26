import { ValidationPipe } from '@nestjs/common';
import { INestApplication } from '@nestjs/common';

export function setupValidation(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      errorHttpStatusCode: 400,
      validationError: {
        target: false,
        value: false,
      },
    }),
  );
}