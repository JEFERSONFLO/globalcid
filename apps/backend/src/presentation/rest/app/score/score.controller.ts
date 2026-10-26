import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ScoreUseCase } from 'src/aplication/use-cases/app/score/score.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiBearerAuth('access-token')
@ApiTags('Aplication - Score - User - Auth')
@Controller('score')
export class ScoreController {
  constructor(private readonly scoreUseCase: ScoreUseCase) { }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('me')
  async findById(@CurrentAccount() account: any) {
    return this.scoreUseCase.execute(account.id);
  }
}
