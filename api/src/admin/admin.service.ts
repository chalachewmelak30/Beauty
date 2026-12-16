import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateReportStatusDto, UpdateSuspensionDto } from './admin.dto.js';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [users, suspendedUsers, visibleProfiles, activeMatches, openReports, requests] =
      await Promise.all([
        this.prisma.user.count({ where: { deletedAt: null } }),
        this.prisma.user.count({ where: { isSuspended: true, deletedAt: null } }),
        this.prisma.profile.count({ where: { isVisible: true } }),
        this.prisma.match.count({ where: { endedAt: null } }),
        this.prisma.report.count({ where: { status: { in: ['OPEN', 'REVIEWING'] } } }),
        this.prisma.relationshipRequest.count(),
      ]);
    return { users, suspendedUsers, visibleProfiles, activeMatches, openReports, requests };
  }

  listReports() {
    return this.prisma.report.findMany({
      include: {
        reporter: {
          select: { id: true, profile: { select: { displayName: true } } },
        },
        reportedUser: {
          select: {
            id: true,
            isSuspended: true,
            profile: { select: { displayName: true } },
          },
        },
        request: { select: { id: true, title: true, description: true } },
        message: { select: { id: true, body: true, createdAt: true } },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
  }

  async updateReport(id: string, input: UpdateReportStatusDto) {
    const report = await this.prisma.report.findUnique({ where: { id }, select: { id: true } });
    if (!report) throw new NotFoundException('Report not found.');
    return this.prisma.report.update({
      where: { id },
      data: { status: input.status },
      select: { id: true, status: true, updatedAt: true },
    });
  }

  async updateSuspension(id: string, input: UpdateSuspensionDto) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!user) throw new NotFoundException('Member not found.');
    return this.prisma.user.update({
      where: { id },
      data: {
        isSuspended: input.suspended,
        tokenVersion: { increment: 1 },
      },
      select: { id: true, isSuspended: true },
    });
  }

  async removeRequest(id: string) {
    const request = await this.prisma.relationshipRequest.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!request) throw new NotFoundException('Relationship request not found.');
    await this.prisma.relationshipRequest.delete({ where: { id } });
    return { removed: true };
  }
}
