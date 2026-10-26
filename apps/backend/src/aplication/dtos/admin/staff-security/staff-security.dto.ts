import { Type } from 'class-transformer';
import { IsDateString, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class StaffSecurityQueryDto {
  @Type(() => Number) @Min(1) page = 1;
  @Type(() => Number) @Min(1) @Max(100) limit = 20;
  @IsOptional() @IsUUID() accountId?: string;
  @IsOptional() search?: string;
  @IsOptional() @IsDateString() from?: string;
  @IsOptional() @IsDateString() to?: string;
}

export class StaffAuditQueryDto extends StaffSecurityQueryDto {
  @IsOptional() action?: string;
  @IsOptional() @IsUUID() actorId?: string;
  @IsOptional() @IsUUID() targetId?: string;
}
