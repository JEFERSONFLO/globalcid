import { Module } from '@nestjs/common';
import { CashShiftController } from './cash-shift.controller';
import { PrismaCashShiftRepository } from 'src/infrastructure/persistence/prisma/panelbus/cash-register/Shift/PrismaCashShift.repository';

@Module({
  controllers: [CashShiftController],
  providers: [PrismaCashShiftRepository],
})
export class PanelBusCashShiftModule {}
