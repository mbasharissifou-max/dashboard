import { http } from '../../http/http-client';
import { listQuery, toPaginated, formatDateTime, type BackendPage } from './shared';
import type { UserApi } from '@/features/users/api/user-api.contract';
import type { ListQueryParams } from '../../types/pagination';
import type { AppUser, AppUserListItem, UserActivityItem, UserRole, UserStatus } from '@/entities/user/model/types';

interface BackendUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  phone: string | null;
  role: 'landlord' | 'military_family' | 'base_partner' | string;
  status: UserStatus;
  createdAt: string;
  emailVerifiedAt: string | null;
  profileCompletedAt: string | null;
  idVerified: boolean;
}

/**
 * The dashboard only distinguishes Military / Landlord. Military families are
 * military; landlords and base partners both list housing/services, so they
 * show as Landlord.
 */
function toRole(role: BackendUser['role']): UserRole {
  if (role === 'military_family') return 'Military';
  return role === 'base_partner' ? 'Base Partner' : 'Landlord';
}

function toListItem(u: BackendUser): AppUserListItem {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatarUrl: u.avatarUrl ?? undefined,
    phone: u.phone ?? '—',
    role: toRole(u.role),
    status: u.status,
    joinedAt: u.createdAt,
  };
}

function toUser(u: BackendUser): AppUser {
  const recentActivity: UserActivityItem[] = [];
  if (u.profileCompletedAt) {
    recentActivity.push({ id: 'profile', text: 'Completed their profile', time: formatDateTime(u.profileCompletedAt) });
  }
  if (u.emailVerifiedAt) {
    recentActivity.push({ id: 'email', text: 'Verified their email address', time: formatDateTime(u.emailVerifiedAt) });
  }
  recentActivity.push({ id: 'joined', text: 'Created an account', time: formatDateTime(u.createdAt) });

  return {
    ...toListItem(u),
    emailVerified: Boolean(u.emailVerifiedAt),
    idVerified: u.idVerified,
    recentActivity,
  };
}

export class RealUserApi implements UserApi {
  async list(params: ListQueryParams = {}) {
    const res = await http.get<BackendPage<BackendUser>>('/admin/users', { query: listQuery(params) });
    return toPaginated(res, toListItem);
  }

  async getById(id: string) {
    return toUser(await http.get<BackendUser>(`/admin/users/${id}`));
  }

  async suspend(id: string) {
    await http.patch(`/admin/users/${id}/suspend`);
    return this.getById(id);
  }

  async reactivate(id: string) {
    await http.patch(`/admin/users/${id}/reactivate`);
    return this.getById(id);
  }
}