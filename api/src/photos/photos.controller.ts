import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { AuthRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UpdatePhotoConsentDto } from './photos.dto.js';
import { PhotosService } from './photos.service.js';

@Controller('profiles/me/photos')
@UseGuards(JwtAuthGuard)
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Get()
  list(@Req() request: AuthRequest) {
    return this.photosService.listMine(request.user!.sub);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    }),
  )
  upload(@Req() request: AuthRequest, @UploadedFile() file?: Express.Multer.File) {
    return this.photosService.upload(request.user!.sub, file);
  }

  @Patch(':id')
  updateConsent(
    @Req() request: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePhotoConsentDto,
  ) {
    return this.photosService.updateConsent(request.user!.sub, id, input);
  }

  @Delete(':id')
  remove(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.photosService.remove(request.user!.sub, id);
  }
}
