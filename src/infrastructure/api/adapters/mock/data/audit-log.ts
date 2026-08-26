import type { AuditLogEntry } from '@/entities/audit-log/model/types';

export const mockAuditLog: AuditLogEntry[] = [
  {
    id: 'log-1',
    actorId: 'owner-1',
    actorName: 'Ayon Rahman',
    action: 'admin_invited',
    description: 'Invited Priya Sen as an admin',
    targetName: 'Priya Sen',
    createdAt: '2026-08-20T10:00:00.000Z',
  },
  {
    id: 'log-2',
    actorId: 'owner-1',
    actorName: 'Ayon Rahman',
    action: 'admin_suspended',
    description: 'Suspended admin David Chen',
    targetName: 'David Chen',
    createdAt: '2026-07-30T14:05:00.000Z',
  },
  {
    id: 'log-3',
    actorId: 'admin-1',
    actorName: 'Sarah Khan',
    action: 'verification_approved',
    description: 'Approved verification for Green Homes LLC',
    targetName: 'Green Homes LLC',
    createdAt: '2026-08-24T09:20:00.000Z',
  },
  {
    id: 'log-4',
    actorId: 'owner-1',
    actorName: 'Ayon Rahman',
    action: 'admin_permissions_updated',
    description: "Updated Sarah Khan's permissions",
    targetName: 'Sarah Khan',
    createdAt: '2026-08-15T11:30:00.000Z',
  },
];
