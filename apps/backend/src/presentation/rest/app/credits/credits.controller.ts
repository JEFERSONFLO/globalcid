import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CreditsDto } from 'src/aplication/dtos/app/credits/credits.dto';
import { CreditsUseCase } from 'src/aplication/use-cases/app/credits/credits.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@ApiBearerAuth()
@ApiTags('Aplication - Credits - Management')
@Controller('credits')
export class CreditsController {
  constructor(private readonly creditsUseCase: CreditsUseCase) { }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('me')
  async findByIdUser(@CurrentAccount() account: any) {
    return this.creditsUseCase.findByIdUser(account.id);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiBody({ type: CreditsDto })
  @Post('Recharge')
  async RechargeByUser(
    @CurrentAccount() account: any,
    @Body() data: CreditsDto,
  ) {
    return this.creditsUseCase.RechargeByUser(data, account.id);
  }


  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('valid')
  async validCredits(@CurrentAccount() account: any) {
    return this.creditsUseCase.validCredits(account.id);
  }
}
