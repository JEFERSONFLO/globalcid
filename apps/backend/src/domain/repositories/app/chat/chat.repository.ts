export const CHAT_REPOSITORY = 'CHAT_REPOSITORY';
export interface ChatRepository {
    findAll(query: any): Promise<any>;


}