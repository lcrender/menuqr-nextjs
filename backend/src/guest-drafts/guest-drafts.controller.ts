import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator';
import { RecaptchaService } from '../common/recaptcha/recaptcha.service';
import { GuestDraftsService } from './guest-drafts.service';
import { CreateGuestDraftDto } from './dto/create-guest-draft.dto';
import { UpdateGuestDraftDto } from './dto/update-guest-draft.dto';
import { GUEST_DRAFT_MAX_FILE_BYTES, GUEST_DRAFT_TOKEN_HEADER } from './guest-drafts.constants';

const TokenHeader = () =>
  ApiHeader({ name: 'X-Guest-Draft-Token', description: 'Token devuelto al crear el borrador', required: true });

/** Rutas públicas (sin JWT): se autentican con el token del borrador. */
@ApiTags('guest-drafts')
@Controller('guest-drafts')
@Public()
@UseGuards(ThrottlerGuard)
export class GuestDraftsController {
  constructor(
    private readonly guestDrafts: GuestDraftsService,
    private readonly recaptcha: RecaptchaService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 10, ttl: 60 * 60 * 1000 } })
  @ApiOperation({ summary: 'Crear borrador de invitado (devuelve el token una sola vez)' })
  @ApiBody({ type: CreateGuestDraftDto })
  @ApiResponse({ status: 201, description: '{ id, token, expiresAt, templateId, payload }' })
  async create(@Body() dto: CreateGuestDraftDto, @Req() req: any) {
    await this.recaptcha.verifyOptionalForRegister(dto.recaptchaToken, this.clientIp(req), {
      expectedAction: 'guest_draft_create',
    });
    return this.guestDrafts.create(dto.templateId, dto.payload);
  }

  @Get(':id')
  @Throttle({ default: { limit: 120, ttl: 60 * 1000 } })
  @TokenHeader()
  @ApiOperation({
    summary: 'Obtener borrador de invitado',
    description: 'Token por header X-Guest-Draft-Token o query ?token= (preview en teléfono).',
  })
  async get(
    @Param('id') id: string,
    @Headers(GUEST_DRAFT_TOKEN_HEADER) headerToken?: string,
    @Query('token') queryToken?: string,
  ) {
    return this.guestDrafts.get(id, headerToken || queryToken);
  }

  @Patch(':id')
  @Throttle({ default: { limit: 120, ttl: 60 * 1000 } })
  @TokenHeader()
  @ApiOperation({ summary: 'Actualizar payload del borrador (merge por defecto)' })
  @ApiBody({ type: UpdateGuestDraftDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateGuestDraftDto,
    @Headers(GUEST_DRAFT_TOKEN_HEADER) token?: string,
  ) {
    return this.guestDrafts.update(id, token, {
      payload: dto.payload,
      replace: dto.replace,
      templateId: dto.templateId,
    });
  }

  @Post(':id/media')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 40, ttl: 60 * 1000 } })
  @TokenHeader()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: GUEST_DRAFT_MAX_FILE_BYTES, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Subir imagen al borrador (tope 15 MB totales por borrador)' })
  @ApiBody({
    schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } }, required: ['file'] },
  })
  @ApiResponse({ status: 201, description: '{ url }' })
  async uploadMedia(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Headers(GUEST_DRAFT_TOKEN_HEADER) token?: string,
  ) {
    return this.guestDrafts.uploadMedia(id, token, file);
  }

  private clientIp(req: any): string | undefined {
    const forwarded = req?.headers?.['x-forwarded-for'];
    return (
      (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : '') ||
      req?.ip ||
      req?.socket?.remoteAddress ||
      undefined
    );
  }
}
