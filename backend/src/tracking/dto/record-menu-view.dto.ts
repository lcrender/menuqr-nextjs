import { IsBoolean, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const ENTITY_ID = /^[A-Za-z0-9_-]{8,64}$/;

export class RecordMenuViewDto {
  @IsOptional()
  @IsString()
  @Matches(ENTITY_ID)
  menuId?: string;

  @IsOptional()
  @IsString()
  @Matches(ENTITY_ID)
  restaurantId?: string;

  @IsString()
  @Matches(/^[A-Za-z0-9-]{8,80}$/)
  deviceId: string;

  @IsOptional()
  @IsBoolean()
  qr?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  qrCodeId?: string;
}
