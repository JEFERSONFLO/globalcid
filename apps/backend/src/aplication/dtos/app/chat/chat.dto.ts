export class ChatMessageDto {
    id!: string;
    senderType!: 'DRIVER' | 'USER';
    content!: string;
    read!: boolean;
    createdAt!: Date;
}

export class ChatConversationDto {
    id!: string;
    userId!: string;
    driverId!: string;
    messages!: ChatMessageDto[];
    createdAt!: Date;
    updatedAt!: Date;
}