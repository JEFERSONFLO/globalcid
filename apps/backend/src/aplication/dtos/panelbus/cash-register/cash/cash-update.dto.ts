import { PartialType } from "@nestjs/swagger";
import { CashDTO } from './cash-create.dto';
export class ChastUpdateDTO extends PartialType(CashDTO) { }
