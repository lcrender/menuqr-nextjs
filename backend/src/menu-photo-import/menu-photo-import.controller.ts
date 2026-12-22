import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Request,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { ImportMenuFromPhotoDto } from './dto/import-menu-from-photo.dto';
import { MenuPhotoImportService } from './menu-photo-import.service';

@ApiTags('admin-tools-menu-photo')
@Controller('admin/tools/menu-photo')
@ApiBearerAuth()
@Roles('ADMIN', 'SUPER_ADMIN')
export class MenuPhotoImportController {
  constructor(private readonly menuPhotoImport: MenuPhotoImportService) {}

  @Get('quota')
  @ApiOperation({ summary: 'Consultar cupo disponible de creación de menú desde foto con IA' })
  async getQuota(@Request() req: any) {
    return this.menuPhotoImport.getQuotaForActor(req.user);
  }

  @Post('preview')
  @ApiOperation({ summary: 'Analizar fotos de menú impreso (OpenAI Vision)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['files', 'currency'],
      properties: {
        currency: { type: 'string', example: 'ARS' },
        model: {
          type: 'string',
          example: 'gpt-4o',
          description: 'gpt-4o o gpt-4o-mini (solo Super Admin)',
        },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @UseInterceptors(
    FilesInterceptor('files', 8, {
      limits: { fileSize: 3 * 1024 * 1024 },
    }),
  )
  async preview(
    @Request() req: any,
    @UploadedFiles() files: Express.Multer.File[],
    @Body('currency') currency: string,
    @Body('model') model?: string,
  ) {
    if (!files?.length) {
      throw new BadRequestException('Subí al menos una foto del menú (campo multipart "files")');
    }
    if (!currency?.trim()) {
      throw new BadRequestException('currency es requerido');
    }
    for (const f of files) {
      if (!f?.buffer?.length) {
        throw new BadRequestException('Una de las imágenes llegó vacía');
      }
      const mime = (f.mimetype || '').toLowerCase();
      if (!mime.startsWith('image/')) {
        throw new BadRequestException(`Archivo no es imagen: ${f.originalname || mime}`);
      }
    }
    return this.menuPhotoImport.previewFromImages(files, currency.trim(), req.user, model);
  }

  @Post('import')
  @ApiOperation({ summary: 'Persistir menú desde preview editado (sin fotos de productos)' })
  async import(@Request() req: any, @Body() dto: ImportMenuFromPhotoDto) {
    return this.menuPhotoImport.importFromPreview(dto, req.user);
  }
}
