import { IsBoolean, IsIn, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { GUEST_DRAFT_TEMPLATE_IDS } from '../guest-drafts.constants';

export class UpdateGuestDraftDto {
  @ApiProperty({
    description: 'Payload parcial o completo. Por defecto se fusiona (shallow) con el payload actual.',
    type: 'object',
    additionalProperties: true,
  })
  @IsObject({ message: 'payload debe ser un objeto' })
  payload: Record<string, any>;

  @ApiProperty({
    description: 'Si es true, reemplaza por completo el payload en lugar de fusionar claves de primer nivel.',
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  replace?: boolean;

  @ApiProperty({
    description: 'Cambiar la plantilla del borrador (opcional).',
    required: false,
    enum: GUEST_DRAFT_TEMPLATE_IDS,
  })
  @IsOptional()
  @IsString()
  @IsIn([...GUEST_DRAFT_TEMPLATE_IDS], { message: 'templateId inválido' })
  templateId?: string;
}
