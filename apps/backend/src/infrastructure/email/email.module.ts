import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';
import { MailService } from './nodemailer-email.service';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';

@Module({
  imports: [
    ConfigModule,
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const port = Number(config.get<string>('MAIL_PORT') ?? '587');
        const username = config.get<string>('MAIL_USERNAME');
        const password = config.get<string>('MAIL_PASSWORD');

        return {
          transport: {
            host: config.get<string>('MAIL_HOST'),
            port,
            secure: port === 465,
            ...(username && password
              ? { auth: { user: username, pass: password } }
              : {}),
          },
          defaults: {
            from: `"${config.get<string>('MAIL_FROM_NAME') ?? 'App Reservas'}" <${config.get<string>('MAIL_FROM_ADDRESS')}>`,
          },
          template: {
            dir: join(process.cwd(), 'src/infrastructure/email/templates'),
            adapter: new HandlebarsAdapter(),
            options: {
              strict: true,
            },
          },
        };
      },
    }),
  ],

  providers: [
    MailService,
    {
      provide: 'IEmailService',
      useClass: MailService,
    },
  ],

  exports: [MailService, 'IEmailService'],
})
export class EmailModule {}
