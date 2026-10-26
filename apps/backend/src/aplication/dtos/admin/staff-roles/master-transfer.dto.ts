import { IsString, IsUUID, Matches, MinLength } from 'class-validator';

export class RequestMasterRoleTransferDto {
  @IsUUID('4')
  targetAccountId!: string;

  @IsUUID('4')
  previousMasterRoleId!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

export class ConfirmMasterRoleTransferDto {
  @IsString()
  challengeToken!: string;

  @Matches(/^\d{6}$/)
  verificationCode!: string;
}

export interface MasterTransferRequestResult {
  challengeToken: string;
  expiresInSeconds: number;
}

export interface MasterTransferCandidate {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: { id: string; name: string };
}

export interface MasterTransferCandidates {
  accounts: MasterTransferCandidate[];
  fallbackRoles: Array<{ id: string; name: string }>;
}
