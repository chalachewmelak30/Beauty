import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProfilesService } from './profiles.service.js';

describe('ProfilesService', () => {
  const prisma = {
    profile: {
      findMany: vi.fn(),
    },
    block: {
      findMany: vi.fn().mockResolvedValue([]),
    },
  };
  let profilesService: ProfilesService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        ProfilesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    profilesService = module.get(ProfilesService);
  });

  it('omits age and gender when the member has hidden them', async () => {
    prisma.profile.findMany.mockResolvedValue([
      {
        userId: 'public-member',
        displayName: 'Avery',
        city: 'Brooklyn',
        introduction: 'Here for something meaningful.',
        relationshipGoals: ['SERIOUS_RELATIONSHIP'],
        interests: ['Art'],
        education: null,
        photoUrl: null,
        showAge: false,
        showGender: false,
        user: {
          dateOfBirth: new Date('1995-01-01T00:00:00.000Z'),
          gender: 'WOMAN',
          email: 'private@example.com',
          phone: '+15555550123',
        },
      },
    ]);

    const [profile] = await profilesService.discover({}, 'viewer-id');

    expect(profile).toMatchObject({
      id: 'public-member',
      displayName: 'Avery',
      age: null,
      gender: null,
    });
    expect(profile).not.toHaveProperty('email');
    expect(profile).not.toHaveProperty('phone');
  });
});
