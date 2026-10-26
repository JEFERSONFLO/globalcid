// src/presentation/rest/user.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RegisterDto } from 'src/aplication/dtos/app/auth/register.dto';
import { RegisterUseCase } from 'src/aplication/use-cases/app/auth/register.use-case';
@ApiTags('Aplication - Auth')
@Controller('auth')
export class RegisterController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
  ) { }
  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @ApiBody({ type: RegisterDto })
  async create(@Body() createDto: RegisterDto): Promise<{ message: string }> {
    return this.registerUseCase.execute(createDto);
  }

}
