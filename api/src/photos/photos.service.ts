import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { fileTypeFromBuffer } from 'file-type';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../storage/cloudinary.service.js';
import { UpdatePhotoConsentDto } from './photos.dto.js';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const maximumSize = 5 * 1024 * 1024;

@Injectable()
export class PhotosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async listMine(userId: string) {
    return this.prisma.profilePhoto.findMany({
      where: { userId },
      select: { id: true, url: true, isPublic: true, isMain: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async upload(userId: string, file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Choose a photo to upload.');
    if (file.buffer.byteLength > maximumSize) {
      throw new BadRequestException('Photos must be 5 MB or smaller.');
    }
    const actualType = await fileTypeFromBuffer(file.buffer);
    if (!actualType || !allowedTypes.has(actualType.mime) || file.mimetype !== actualType.mime) {
      throw new BadRequestException('Upload a valid JPEG, PNG, or WebP image.');
    }

    const result = await this.cloudinary.upload(userId, file.buffer);
    try {
      return await this.prisma.profilePhoto.create({
        data: {
          userId,
          url: result.secure_url,
          cloudinaryPublicId: result.public_id,
        },
        select: { id: true, url: true, isPublic: true, isMain: true, createdAt: true },
      });
    } catch (error) {
      await this.cloudinary.remove(result.public_id);
      throw error;
    }
  }

  async updateConsent(userId: string, photoId: string, input: UpdatePhotoConsentDto) {
    const photo = await this.prisma.profilePhoto.findFirst({
      where: { id: photoId, userId },
      select: { id: true, url: true, cloudinaryPublicId: true, isPublic: true, isMain: true },
    });
    if (!photo) throw new NotFoundException('Photo not found.');

    const isPublic = input.isPublic ?? photo.isPublic;
    const isMain = input.isMain ?? photo.isMain;
    if (isMain && !isPublic) {
      throw new BadRequestException('A main profile photo must be explicitly shared publicly.');
    }

    return this.prisma.$transaction(async (transaction) => {
      if (isMain) {
        await transaction.profilePhoto.updateMany({
          where: { userId, isMain: true, id: { not: photoId } },
          data: { isMain: false },
        });
      }
      const updated = await transaction.profilePhoto.update({
        where: { id: photoId },
        data: { isPublic, isMain },
        select: { id: true, url: true, isPublic: true, isMain: true, createdAt: true },
      });
      if (isMain) {
        await transaction.profile.update({
          where: { userId },
          data: { photoUrl: photo.url, photoPublicId: photo.cloudinaryPublicId },
        });
      } else if (photo.isMain) {
        await transaction.profile.update({
          where: { userId },
          data: { photoUrl: null, photoPublicId: null },
        });
      }
      return updated;
    });
  }

  async remove(userId: string, photoId: string) {
    const photo = await this.prisma.profilePhoto.findFirst({
      where: { id: photoId, userId },
      select: { id: true, cloudinaryPublicId: true, isMain: true },
    });
    if (!photo) throw new NotFoundException('Photo not found.');

    await this.prisma.profilePhoto.delete({ where: { id: photo.id } });
    if (photo.isMain) {
      await this.prisma.profile.update({
        where: { userId },
        data: { photoUrl: null, photoPublicId: null },
      });
    }
    await this.cloudinary.remove(photo.cloudinaryPublicId);
    return { removed: true };
  }
}
