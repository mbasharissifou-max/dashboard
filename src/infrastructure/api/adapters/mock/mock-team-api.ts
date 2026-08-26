import { ApiError } from '../../errors/api-error';
import { applySearch, paginate, simulateLatency } from './mock-behavior';
import { mockStore } from './data/mock-store';
import { mockAuditLog } from './data/audit-log';
import type { TeamApi } from '@/features/team/api/team-api.contract';
import type { ListQueryParams } from '@/infrastructure/api/types/pagination';
import type { TeamMember, TeamMemberListItem } from '@/entities/team-member/model/types';

function toListItem(m: TeamMember): TeamMemberListItem {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    status: m.status,
    permissionCount: m.permissions.length,
    lastActiveAt: m.lastActiveAt,
  };
}

function assertNotOwner(member: TeamMember) {
  if (member.role === 'owner') {
    // Requires ApiError.forbidden() — see the one-line addition to
    // api-error.ts noted in the delivery notes.
    throw ApiError.forbidden('The Owner account is protected and cannot be modified this way.');
  }
}

function logAction(actorName: string, action: string, description: string, targetName?: string) {
  mockAuditLog.unshift({
    id: `log-${Date.now()}`,
    actorId: 'owner-1',
    actorName,
    // Cast is fine for the mock; the real backend controls this enum server-side.
    action: action as never,
    description,
    targetName,
    createdAt: new Date().toISOString(),
  });
}

export class MockTeamApi implements TeamApi {
  async list(params: ListQueryParams = {}) {
    await simulateLatency();
    let items = mockStore.teamMembers;
    items = applySearch(items, params.search, (m) => `${m.name} ${m.email}`);
    const listItems = items.map(toListItem);
    return paginate(listItems, params);
  }

  async getById(id: string) {
    await simulateLatency();
    const found = mockStore.teamMembers.find((m) => m.id === id);
    if (!found) throw ApiError.notFound('Team member');
    return found;
  }

  async invite(payload: { name: string; email: string; permissions: TeamMember['permissions'] }) {
    await simulateLatency(300, 700);
    if (mockStore.teamMembers.some((m) => m.email.toLowerCase() === payload.email.toLowerCase())) {
      throw ApiError.conflict('An admin with this email already exists.');
    }
    const member: TeamMember = {
      id: `admin-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      role: 'admin',
      status: 'invited',
      permissions: payload.permissions,
      invitedAt: new Date().toISOString(),
    };
    mockStore.teamMembers.push(member);
    logAction('Ayon Rahman', 'admin_invited', `Invited ${member.name} as an admin`, member.name);
    return member;
  }

  async updatePermissions(id: string, payload: { permissions: TeamMember['permissions'] }) {
    await simulateLatency(300, 700);
    const found = mockStore.teamMembers.find((m) => m.id === id);
    if (!found) throw ApiError.notFound('Team member');
    assertNotOwner(found);
    found.permissions = payload.permissions;
    logAction('Ayon Rahman', 'admin_permissions_updated', `Updated ${found.name}'s permissions`, found.name);
    return found;
  }

  async suspend(id: string) {
    await simulateLatency(300, 700);
    const found = mockStore.teamMembers.find((m) => m.id === id);
    if (!found) throw ApiError.notFound('Team member');
    assertNotOwner(found);
    if (found.status === 'suspended') {
      throw ApiError.conflict('This admin is already suspended.');
    }
    found.status = 'suspended';
    // In the real adapter: bump tokenVersion / revoke sessions server-side here.
    logAction('Ayon Rahman', 'admin_suspended', `Suspended admin ${found.name}`, found.name);
    return found;
  }

  async reactivate(id: string) {
    await simulateLatency(300, 700);
    const found = mockStore.teamMembers.find((m) => m.id === id);
    if (!found) throw ApiError.notFound('Team member');
    assertNotOwner(found);
    found.status = 'active';
    logAction('Ayon Rahman', 'admin_reactivated', `Reactivated admin ${found.name}`, found.name);
    return found;
  }

  async remove(id: string) {
    await simulateLatency(300, 700);
    const found = mockStore.teamMembers.find((m) => m.id === id);
    if (!found) throw ApiError.notFound('Team member');
    assertNotOwner(found);
    mockStore.teamMembers = mockStore.teamMembers.filter((m) => m.id !== id);
    // In the real adapter: revoke sessions server-side here too, same as suspend.
    logAction('Ayon Rahman', 'admin_removed', `Removed admin ${found.name}`, found.name);
  }

  async listActivityLog(params: ListQueryParams = {}) {
    await simulateLatency();
    let items = [...mockAuditLog];
    items = applySearch(items, params.search, (l) => `${l.actorName} ${l.description}`);
    return paginate(items, params);
  }
}
