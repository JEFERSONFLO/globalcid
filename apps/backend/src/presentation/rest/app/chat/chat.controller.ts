import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JWT } from 'google-auth-library/build/src/auth/jwtclient';
import { ChatmessagesDto } from 'src/aplication/dtos/app/chat/chat-id.dto';
import { CreateChatDto } from 'src/aplication/dtos/app/chat/create-chat.dto';
import { MessageDto } from 'src/aplication/dtos/app/chat/message.dto';
import { ChatUseCase } from 'src/aplication/use-cases/app/Chat/Chat.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';

import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@ApiTags('Aplication - Chat - Management')
@Controller('Chat')
export class ChatController {
    constructor(private readonly chatUseCase: ChatUseCase) { }

    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Get('user')
    async findAllByUser(
        @CurrentAccount() account: any,
        @Query('search') search?: string,
    ) {
        return this.chatUseCase.getChatsByUser(account.id, search);
    }

    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Get('driver')
    async findAllByDriver(
        @CurrentAccount() account: any,
        @Query('search') search?: string,
    ) {
        return this.chatUseCase.getChatsByDriver(account.id, search);
    }
    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Post()
    async createChat(@CurrentAccount() account: any, @Body() dto: CreateChatDto) {
        return this.chatUseCase.createChat(dto.reservationId);
    }


    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Post('messages')
    async sendMessage(@CurrentAccount() account: any, @Body() data: MessageDto) {
        return this.chatUseCase.sendMessage(account.id, data);
    }
    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Post('messages/id')
    async myMessages(
        @CurrentAccount() account: any,
        @Body() data: ChatmessagesDto,
    ) {
        return this.chatUseCase.myMessages(account.id, data);
    }
    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Post('messages/id/driver')
    async myMessagesdriver(
        @CurrentAccount() account: any,
        @Body() data: ChatmessagesDto,
    ) {
        return this.chatUseCase.myMessagesDriver(account.id, data);
    }

    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Post('messages/read/client')
    async markMessagesAsRead(
        @CurrentAccount() account: any,
        @Body() data: ChatmessagesDto,
    ) {
        return this.chatUseCase.markMessagesAsRead(account.id, data);
    }
    @UseGuards(JwtGuard)
    @ApiBearerAuth('access-token')
    @Post('messages/read/Driver')
    async markMessagesAsReadDriver(
        @CurrentAccount() account: any,
        @Body() data: ChatmessagesDto,
    ) {
        return this.chatUseCase.markMessagesAsReadDriver(account.id, data);
    }



    @Get(':chatId/messages')
    @UseGuards(JwtGuard)
    async getMessages(
        @Param('chatId') chatId: string,
        @Query('page') page = '1',
        @Query('limit') limit = '30',
        @CurrentAccount() account: any,
    ) {

        return this.chatUseCase.getMessages(chatId, account.id, +page, +limit);
    }
}
