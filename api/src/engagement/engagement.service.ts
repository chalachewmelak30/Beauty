import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportDto, SendMessageDto } from './engagement.dto.js';

@Injectable()
export class EngagementService {
  constructor(private readonly prisma: PrismaService) {}

  async like(senderId: string, recipientId: string) {
    if (senderId === recipientId) {
      throw new BadRequestException('You cannot send interest to your own profile.');
    }
    const recipient = await this.prisma.profile.findFirst({
      where: { userId: recipientId, isVisible: true },
      select: { userId: true },
    });
    if (!recipient) throw new NotFoundException('Profile not found.');
    await this.ensureNotBlocked(senderId, recipientId);

    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.like.upsert({
          where: { senderId_recipientId: { senderId, recipientId } },
          update: {},
          create: { senderId, recipientId },
        });
        const reverseLike = await transaction.like.findUnique({
          where: { senderId_recipientId: { senderId: recipientId, recipientId: senderId } },
          select: { id: true },
        });
        if (!reverseLike) return { liked: true, matched: false, matchId: null };

        const [firstUserId, secondUserId] = [senderId, recipientId].sort();
        const previousMatch = await transaction.match.findUnique({
          where: { firstUserId_secondUserId: { firstUserId, secondUserId } },
          select: { id: true, endedAt: true },
        });
        if (previousMatch?.endedAt) {
          await transaction.message.deleteMany({ where: { matchId: previousMatch.id } });
          await transaction.match.update({
            where: { id: previousMatch.id },
            data: { endedAt: null },
          });
          return { liked: true, matched: true, matchId: previousMatch.id };
        }
        const match = previousMatch ?? await transaction.match.create({
          data: { firstUserId, secondUserId },
          select: { id: true },
        });
        return { liked: true, matched: true, matchId: match.id };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const [firstUserId, secondUserId] = [senderId, recipientId].sort();
        const match = await this.prisma.match.findUnique({
          where: { firstUserId_secondUserId: { firstUserId, secondUserId } },
          select: { id: true, endedAt: true },
        });
        if (match && !match.endedAt) {
          return { liked: true, matched: true, matchId: match.id };
        }
      }
      throw error;
    }
  }

  async unlike(senderId: string, recipientId: string) {
    await this.prisma.like.deleteMany({ where: { senderId, recipientId } });
    return { liked: false };
  }

  async getReceivedLikes(userId: string) {
    const blocked = await this.prisma.block.findMany({
      where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
      select: { blockerId: true, blockedId: true },
    });
    const excludedIds = blocked.map((block) =>
      block.blockerId === userId ? block.blockedId : block.blockerId,
    );
    const likes = await this.prisma.like.findMany({
      where: {
        recipientId: userId,
        senderId: { notIn: excludedIds },
        sender: { profile: { isVisible: true } },
      },
      include: {
        sender: {
          select: {
            id: true,
            profile: {
              select: { displayName: true, city: true, photoUrl: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return likes.map((like) => ({
      id: like.sender.id,
      displayName: like.sender.profile?.displayName,
      city: like.sender.profile?.city,
      photoUrl: like.sender.profile?.photoUrl,
      createdAt: like.createdAt,
    }));
  }

  async getSentLikes(userId: string) {
    const likes = await this.prisma.like.findMany({
      where: { senderId: userId },
      select: { recipientId: true },
    });
    return likes.map((like) => like.recipientId);
  }

  async getMatches(userId: string) {
    const matches = await this.prisma.match.findMany({
      where: {
        endedAt: null,
        OR: [{ firstUserId: userId }, { secondUserId: userId }],
      },
      include: {
        firstUser: {
          select: {
            id: true,
            profile: { select: { displayName: true, city: true, photoUrl: true, isVisible: true } },
          },
        },
        secondUser: {
          select: {
            id: true,
            profile: { select: { displayName: true, city: true, photoUrl: true, isVisible: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    const blocked = await this.prisma.block.findMany({
      where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
      select: { blockerId: true, blockedId: true },
    });
    const blockedIds = new Set(
      blocked.map((block) =>
        block.blockerId === userId ? block.blockedId : block.blockerId,
      ),
    );
    return matches
      .map((match) => {
        const other = match.firstUserId === userId ? match.secondUser : match.firstUser;
        if (blockedIds.has(other.id) || !other.profile?.isVisible) return null;
        return {
          id: match.id,
          createdAt: match.createdAt,
          member: {
            id: other.id,
            displayName: other.profile.displayName,
            city: other.profile.city,
            photoUrl: other.profile.photoUrl,
          },
        };
      })
      .filter((match) => match !== null);
  }

  async endMatch(userId: string, matchId: string) {
    const match = await this.prisma.match.findUnique({ where: { id: matchId } });
    if (!match) throw new NotFoundException('Match not found.');
    if (match.firstUserId !== userId && match.secondUserId !== userId) {
      throw new ForbiddenException('You cannot end someone else’s match.');
    }
    if (match.endedAt) return { ended: true };
    await this.prisma.match.update({ where: { id: matchId }, data: { endedAt: new Date() } });
    return { ended: true };
  }

  async listMessages(userId: string, matchId: string) {
    await this.requireActiveMatch(userId, matchId);
    return this.prisma.message.findMany({
      where: { matchId },
      select: {
        id: true,
        senderId: true,
        body: true,
        createdAt: true,
        readAt: true,
      },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
  }

  async sendMessage(userId: string, matchId: string, input: SendMessageDto) {
    await this.requireActiveMatch(userId, matchId);
    const body = input.body.trim();
    if (!body) throw new BadRequestException('Message cannot be blank.');
    return this.prisma.message.create({
      data: { matchId, senderId: userId, body },
      select: { id: true, senderId: true, body: true, createdAt: true },
    });
  }

  async block(blockerId: string, blockedId: string) {
    if (blockerId === blockedId) throw new BadRequestException('You cannot block yourself.');
    const user = await this.prisma.user.findUnique({
      where: { id: blockedId },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Member not found.');
    await this.prisma.$transaction([
      this.prisma.block.upsert({
        where: { blockerId_blockedId: { blockerId, blockedId } },
        update: {},
        create: { blockerId, blockedId },
      }),
      this.prisma.like.deleteMany({
        where: {
          OR: [
            { senderId: blockerId, recipientId: blockedId },
            { senderId: blockedId, recipientId: blockerId },
          ],
        },
      }),
      this.prisma.match.updateMany({
        where: {
          endedAt: null,
          OR: [
            { firstUserId: blockerId, secondUserId: blockedId },
            { firstUserId: blockedId, secondUserId: blockerId },
          ],
        },
        data: { endedAt: new Date() },
      }),
    ]);
    return { blocked: true };
  }

  async unblock(blockerId: string, blockedId: string) {
    await this.prisma.block.deleteMany({ where: { blockerId, blockedId } });
    return { blocked: false };
  }

  async createReport(reporterId: string, input: CreateReportDto) {
    const targets = [input.reportedUserId, input.requestId, input.messageId].filter(Boolean);
    if (targets.length !== 1) {
      throw new BadRequestException('Choose exactly one profile, request, or message to report.');
    }

    let reportedUserId = input.reportedUserId;
    if (input.requestId) {
      const request = await this.prisma.relationshipRequest.findUnique({
        where: { id: input.requestId },
        select: { userId: true },
      });
      if (!request) throw new NotFoundException('Relationship request not found.');
      reportedUserId = request.userId;
    }
    if (input.messageId) {
      const message = await this.prisma.message.findUnique({
        where: { id: input.messageId },
        select: { senderId: true, match: { select: { firstUserId: true, secondUserId: true } } },
      });
      if (!message) throw new NotFoundException('Message not found.');
      if (![message.match.firstUserId, message.match.secondUserId].includes(reporterId)) {
        throw new ForbiddenException('You can only report messages in your own conversations.');
      }
      if (message.senderId === reporterId) {
        throw new BadRequestException('You cannot report a message you sent.');
      }
      reportedUserId = message.senderId;
    }
    if (input.reportedUserId) {
      const target = await this.prisma.user.findUnique({
        where: { id: input.reportedUserId },
        select: { id: true },
      });
      if (!target) throw new NotFoundException('Member not found.');
    }
    if (reportedUserId === reporterId) {
      throw new BadRequestException('You cannot report your own profile.');
    }
    return this.prisma.report.create({
      data: {
        reporterId,
        reportedUserId,
        requestId: input.requestId,
        messageId: input.messageId,
        reason: input.reason.trim(),
      },
      select: { id: true, status: true, createdAt: true },
    });
  }

  private async ensureNotBlocked(firstUserId: string, secondUserId: string) {
    const block = await this.prisma.block.findFirst({
      where: {
        OR: [
          { blockerId: firstUserId, blockedId: secondUserId },
          { blockerId: secondUserId, blockedId: firstUserId },
        ],
      },
      select: { id: true },
    });
    if (block) throw new ForbiddenException('You cannot interact with this member.');
  }

  private async requireActiveMatch(userId: string, matchId: string) {
    const match = await this.prisma.match.findFirst({
      where: {
        id: matchId,
        endedAt: null,
        OR: [{ firstUserId: userId }, { secondUserId: userId }],
      },
      select: { firstUserId: true, secondUserId: true },
    });
    if (!match) throw new NotFoundException('Active conversation not found.');
    await this.ensureNotBlocked(match.firstUserId, match.secondUserId);
  }
}
