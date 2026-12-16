import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateRequestDto } from './requests.dto.js';

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(viewerId?: string) {
    const blocked = viewerId
      ? await this.prisma.block.findMany({
          where: {
            OR: [{ blockerId: viewerId }, { blockedId: viewerId }],
          },
          select: { blockerId: true, blockedId: true },
        })
      : [];
    const excludedIds = blocked.map((item) =>
      item.blockerId === viewerId ? item.blockedId : item.blockerId,
    );
    const records = await this.prisma.relationshipRequest.findMany({
      where: {
        userId: excludedIds.length ? { notIn: excludedIds } : undefined,
        user: { profile: { isVisible: true } },
      },
      include: {
        user: {
          select: {
            profile: { select: { displayName: true, city: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return records.map((request) => ({
      id: request.id,
      title: request.title,
      description: request.description,
      preferredMinAge: request.preferredMinAge,
      preferredMaxAge: request.preferredMaxAge,
      preferredLocation: request.preferredLocation,
      intention: request.intention,
      photoUrls: request.photoUrls,
      createdAt: request.createdAt,
      author: {
        displayName: request.user.profile?.displayName ?? 'Everly member',
        city: request.user.profile?.city,
      },
    }));
  }

  async listMine(userId: string) {
    return this.prisma.relationshipRequest.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        description: true,
        preferredMinAge: true,
        preferredMaxAge: true,
        preferredLocation: true,
        intention: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, input: CreateRequestDto) {
    if (input.preferredMinAge > input.preferredMaxAge) {
      throw new BadRequestException('Minimum preferred age cannot be greater than maximum age.');
    }

    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile?.isVisible || !profile.displayName || !profile.city) {
      throw new BadRequestException(
        'Complete and publish your profile before sharing a relationship request.',
      );
    }

    return this.prisma.relationshipRequest.create({
      data: {
        userId,
        title: input.title.trim(),
        description: input.description.trim(),
        preferredMinAge: input.preferredMinAge,
        preferredMaxAge: input.preferredMaxAge,
        preferredLocation: input.preferredLocation?.trim() || null,
        intention: input.intention,
      },
      select: {
        id: true,
        title: true,
        description: true,
        preferredMinAge: true,
        preferredMaxAge: true,
        preferredLocation: true,
        intention: true,
        photoUrls: true,
        createdAt: true,
      },
    });
  }

  async remove(userId: string, id: string) {
    const existing = await this.prisma.relationshipRequest.findUnique({
      where: { id },
      select: { userId: true },
    });
    if (!existing) throw new NotFoundException('Relationship request not found.');
    if (existing.userId !== userId) {
      throw new ForbiddenException('You can only remove your own relationship requests.');
    }
    await this.prisma.relationshipRequest.delete({ where: { id } });
    return { success: true };
  }
}
