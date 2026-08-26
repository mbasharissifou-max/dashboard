import type { TeamMember } from '@/entities/team-member/model/types';

export const mockTeamMembers: TeamMember[] = [
  {
    id: 'owner-1',
    name: 'Ayon Rahman',
    email: 'owner@houseops.app',
    role: 'owner',
    status: 'active',
    permissions: [],
    invitedAt: '2024-01-01T00:00:00.000Z',
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: 'admin-1',
    name: 'Sarah Khan',
    email: 'sarah.khan@houseops.app',
    role: 'admin',
    status: 'active',
    permissions: ['users:view', 'users:manage', 'verification:view', 'verification:manage'],
    invitedAt: '2024-03-12T00:00:00.000Z',
    lastActiveAt: '2026-08-24T09:15:00.000Z',
  },
  {
    id: 'admin-2',
    name: 'David Chen',
    email: 'david.chen@houseops.app',
    role: 'admin',
    status: 'suspended',
    permissions: ['properties:view', 'utility_providers:view', 'utility_providers:manage'],
    invitedAt: '2024-05-02T00:00:00.000Z',
    lastActiveAt: '2026-07-30T14:02:00.000Z',
  },
  {
    id: 'admin-3',
    name: 'Priya Sen',
    email: 'priya.sen@houseops.app',
    role: 'admin',
    status: 'invited',
    permissions: ['cms:view', 'cms:manage', 'job_listings:view'],
    invitedAt: '2026-08-20T00:00:00.000Z',
  },
];
