import { TokenFcmDto } from "src/aplication/dtos/devices/tokenFcmDto";

export const DEVICES_REPOSITORY = 'DEVICES_REPOSITORY';
export interface DevicesRepository {
    createFcmToken(data: TokenFcmDto, userId: string): Promise<any>;
}