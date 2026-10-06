import { http } from '../../http/http-client';
import { normalizePermissions } from './real-auth-api';
import { paginateLocal, toPaginated, listQuery, type BackendPage } from './shared';
import type { TeamApi } from '@/features/team/api/team-api.contract';
import type { ListQueryParams } from '../../types/pagination';
import type {
  InviteAdminPayload,
  TeamMember,
  TeamMemberListItem,
  TeamMemberRole,
  TeamMemberStatus,
  UpdatePermissionsPayload,
} from '@/entities/team-member/model/types';
import type { AuditAction, AuditLogEntry } from '@/entities/audit-log/model/types';

interface BackendAdminAccount {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  status: TeamMemberStatus;
  invitedAt: string;
  lastActiveAt: string | null;
  permissions: (string | { permission: string })[];
}

interface BackendAuditLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  description: string;
  targetName?: string | null;
  createdAt: string;
}

function toMember(a: BackendAdminAccount): TeamMember {
  return {
    id: a.id,
    name: a.name,
    email: a.email,
    role: a.role,
    status: a.status,
    permissions: normalizePermissions(a.permissions),
    invitedAt: a.invitedAt,
    lastActiveAt: a.lastActiveAt ?? undefined,
  };
}

function toListItem(a: BackendAdminAccount): TeamMemberListItem {
  return {
    id: a.id,
    name: a.name,
    email: a.email,
    role: a.role,
    status: a.status,
    permissionCount: normalizePermissions(a.permissions).length,
    lastActiveAt: a.lastActiveAt ?? undefined,
  };
}

export class RealTeamApi implements TeamApi {
  async list(params: ListQueryParams = {}) {
    // The backend returns the whole (small) team as a plain array.
    const all = await http.get<BackendAdminAccount[]>('/admin/team');
    const term = params.search?.trim().toLowerCase();
    const filtered = term
      ? all.filter((a) => `${a.name} ${a.email}`.toLowerCase().includes(term))
      : all;
    return paginateLocal(filtered.map(toListItem), params);
  }

  async getById(id: string) {
    return toMember(await http.get<BackendAdminAccount>(`/admin/team/${id}`));
  }

  async invite(payload: InviteAdminPayload) {
    const created = await http.post<{ admin: BackendAdminAccount }>('/admin/team/invite', payload);
    try {
      await http.post(`/admin/team/${created.admin.id}/send-invite`);
    } catch (error) {
      // The invite exists even if the email could not be sent (e.g. SMTP
      // not configured yet); the owner can re-send it later.
      console.warn('Invite created but the email could not be sent.', error);
    }
    return this.getById(created.admin.id);
  }

  async updatePermissions(id: string, payload: UpdatePermissionsPayload) {
    await http.patch(`/admin/team/${id}/permissions`, payload);
    return this.getById(id);
  }

  async suspend(id: string) {
    await http.patch(`/admin/team/${id}/suspend`);
    return this.getById(id);
  }

  async reactivate(id: string) {
    await http.patch(`/admin/team/${id}/reactivate`);
    return this.getById(id);
  }

  async remove(id: string) {
    await http.delete(`/admin/team/${id}`);
  }

  async listActivityLog(params: ListQueryParams = {}) {
    const res = await http.get<BackendPage<BackendAuditLog>>('/admin/audit-log', { query: listQuery(params) });
    return toPaginated(res, (l): AuditLogEntry => ({
      id: l.id,
      actorId: l.actorId,
      actorName: l.actorName,
      action: l.action as AuditAction,
      description: l.description,
      targetName: l.targetName ?? undefined,
      createdAt: l.createdAt,
    }));
  }
}
