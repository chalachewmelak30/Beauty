import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { DiscoverProfilesDto, UpdateProfileDto } from './profiles.dto.js';

function subtractYears(date: Date, years: number) {
  const result = new Date(date);
  result.setUTCFullYear(result.getUTCFullYear() - years);
  return result;
}

function getAge(dateOfBirth: Date) {
  const now = new Date();
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  let age = today.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const hasHadBirthday =
    today.getUTCMonth() > dateOfBirth.getUTCMonth() ||
    (today.getUTCMonth() === dateOfBirth.getUTCMonth() &&
      today.getUTCDate() >= dateOfBirth.getUTCDate());
  if (!hasHadBirthday) age -= 1;
  return age;
}

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async discover(filters: DiscoverProfilesDto, currentUserId?: string) {
    if (
      filters.minAge !== undefined &&
      filters.maxAge !== undefined &&
      filters.minAge > filters.maxAge
    ) {
      throw new BadRequestException('Minimum age cannot be greater than maximum age.');
    }

    const now = new Date();
    const today = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const birthDate: { gte?: Date; lte?: Date } = {};
    if (filters.minAge !== undefined) birthDate.lte = subtractYears(today, filters.minAge);
    if (filters.maxAge !== undefined) {
      birthDate.gte = new Date(subtractYears(today, filters.maxAge + 1).getTime() + 86_400_000);
    }

    const blocked = currentUserId
      ? await this.prisma.block.findMany({
          where: {
            OR: [{ blockerId: currentUserId }, { blockedId: currentUserId }],
          },
          select: { blockerId: true, blockedId: true },
        })
      : [];
    const excludedIds = blocked.map((item) =>
      item.blockerId === currentUserId ? item.blockedId : item.blockerId,
    );
    const profiles = await this.prisma.profile.findMany({
      where: {
        isVisible: true,
        userId: currentUserId
          ? { notIn: [currentUserId, ...excludedIds] }
          : undefined,
        city: filters.location
          ? { contains: filters.location, mode: 'insensitive' }
          : undefined,
        interests: filters.interest ? { has: filters.interest } : undefined,
        relationshipGoals: filters.intention
          ? { has: filters.intention }
          : undefined,
        user: {
          dateOfBirth: Object.keys(birthDate).length ? birthDate : undefined,
          gender: filters.gender,
        },
      },
      include: {
        user: { select: { dateOfBirth: true, gender: true } },
        photos: {
          where: { isPublic: true },
          select: { id: true, url: true, isMain: true },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });

    return profiles.map((profile) => ({
      id: profile.userId,
      displayName: profile.displayName,
      age: profile.showAge ? getAge(profile.user.dateOfBirth) : null,
      city: profile.city,
      gender: profile.showGender ? profile.user.gender : null,
      introduction: profile.introduction,
      relationshipGoals: profile.relationshipGoals,
      interests: profile.interests,
      education: profile.education,
      photoUrl: profile.photoUrl,
      photos: profile.photos,
    }));
  }

  async getPublicProfile(id: string, viewerId?: string) {
    if (viewerId && id !== viewerId) {
      const block = await this.prisma.block.findFirst({
        where: {
          OR: [
            { blockerId: viewerId, blockedId: id },
            { blockerId: id, blockedId: viewerId },
          ],
        },
        select: { id: true },
      });
      if (block) throw new NotFoundException('Profile not found.');
    }
    const profile = await this.prisma.profile.findFirst({
      where: { userId: id, isVisible: true },
      include: {
        user: { select: { dateOfBirth: true, gender: true } },
        photos: {
          where: { isPublic: true },
          select: { id: true, url: true, isMain: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!profile) throw new NotFoundException('Profile not found.');
    return {
      id: profile.userId,
      displayName: profile.displayName,
      age: profile.showAge ? getAge(profile.user.dateOfBirth) : null,
      city: profile.city,
      gender: profile.showGender ? profile.user.gender : null,
      introduction: profile.introduction,
      relationshipGoals: profile.relationshipGoals,
      interests: profile.interests,
      education: profile.education,
      photoUrl: profile.photoUrl,
      photos: profile.photos,
    };
  }

  getMyProfile(userId: string) {
    return this.prisma.profile.findUniqueOrThrow({
      where: { userId },
      select: {
        displayName: true,
        city: true,
        introduction: true,
        relationshipGoals: true,
        interests: true,
        education: true,
        photoUrl: true,
        showAge: true,
        showGender: true,
        isVisible: true,
      },
    });
  }

  async updateMyProfile(userId: string, input: UpdateProfileDto) {
    const current = await this.prisma.profile.findUniqueOrThrow({ where: { userId } });
    const displayName = input.displayName ?? current.displayName;
    const city = input.city ?? current.city;
    const introduction = input.introduction ?? current.introduction;
    const isVisible = input.isVisible ?? current.isVisible;

    if (isVisible && (!displayName?.trim() || !city?.trim() || !introduction?.trim())) {
      throw new BadRequestException(
        'Add a display name, location, and introduction before making your profile visible.',
      );
    }

    return this.prisma.profile.update({
      where: { userId },
      data: input,
      select: {
        displayName: true,
        city: true,
        introduction: true,
        relationshipGoals: true,
        interests: true,
        education: true,
        photoUrl: true,
        showAge: true,
        showGender: true,
        isVisible: true,
      },
    });
  }
}
