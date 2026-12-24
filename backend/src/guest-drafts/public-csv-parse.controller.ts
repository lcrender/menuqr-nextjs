import {
  BadRequestException,
  Controller,
  Post,
  Body,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator';
import { MenusCsvImportService } from '../menus/menus-csv-import.service';

/**
 * Importador CSV público (sin cuenta): solo parsea y devuelve la estructura del menú.
 * No escribe en la base. El frontend guarda el resultado en el borrador de invitado
 * y abre el constructor de prueba.
 */
@ApiTags('guest-drafts')
@Controller('guest-drafts')
@Public()
@UseGuards(ThrottlerGuard)
export class PublicCsvParseController {
  constructor(private readonly csvImport: MenusCsvImportService) {}

  @Post('parse-csv')
  @Throttle({ default: { limit: 30, ttl: 60 * 1000 } })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 3 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Parsear un CSV de menú sin cuenta (solo lectura, no guarda nada)' })
  async parseCsv(
    @UploadedFile() file: Express.Multer.File,
    @Body('menuName') menuName?: string,
    @Body('menuDescription') menuDescription?: string,
  ) {
    if (!file?.buffer) {
      throw new BadRequestException('Archivo CSV requerido (campo multipart "file")');
    }
    return this.csvImport.parseCsvBufferPublic(file.buffer, {
      menuName: typeof menuName === 'string' ? menuName : undefined,
      menuDescription: typeof menuDescription === 'string' ? menuDescription : undefined,
    });
  }
}
