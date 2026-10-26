import {
  Controller,
  Req,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { AdminCompanyCurrent, CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { SseService } from 'src/infrastructure/services/sse/sse-notification.service';


@Controller('notifications')
export class NotificationController {
  constructor(
    private readonly sseService: SseService,
  ) { }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Sse('stream')
  stream(
    @CurrentAdminCompany() admin: AdminCompanyCurrent
  ): Observable<MessageEvent> {

    console.log('USER SSE', admin);

    const userId = admin.id;

    return this.sseService.connect(userId);
  }
}