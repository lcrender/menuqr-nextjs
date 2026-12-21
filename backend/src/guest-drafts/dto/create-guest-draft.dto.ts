import { IsIn, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { GUEST_DRAFT_TEMPLATE_IDS } from '../guest-drafts.constants';

export class CreateGuestDraftDto {
  @ApiProperty({
    description: 'ID de plantilla (API)',
    enum: GUEST_DRAFT_TEMPLATE_IDS,
    example: 'beachBar',
  })
  @IsString()
  @IsNotEmpty()
  @IsIn([...GUEST_DRAFT_TEMPLATE_IDS], { message: 'templateId inválido' })
  templateId: string;

  @ApiProperty({
    description: 'Contenido del borrador: { restaurant, templateConfig?, menus: [{ name, sections: [{ name, items: [...] }] }] }',
    type: 'object',
    additionalProperties: true,
  })
  @IsObject({ message: 'payload debe ser un objeto' })
  payload: Record<string, any>;

  @ApiProperty({
    description: 'Token reCAPTCHA v3 (acción guest_draft_create). Obligatorio si el servidor tiene reCAPTCHA configurado.',
    required: false,
  })
  @IsOptional()
  @IsString()
  recaptchaToken?: string;
}
