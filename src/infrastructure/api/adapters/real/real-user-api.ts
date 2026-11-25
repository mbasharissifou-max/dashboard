import { http } from '../../http/http-client';
import { listQuery, toPaginated, formatDateTime, type BackendPage } from './shared';
import type { UserApi, UserListFilters } from '@/features/users/api/user-api.contract';
import type { ListQueryParams } from '../../types/pagination';
import type { AppUser, AppUserListItem, UserActivityItem, UserRole, UserStatus } from '@/entities/user/model/types';

interface BackendUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  phone: string | null;
  role: 'landlord' | 'military_family' | 'service_provider' | null;
  status: UserStatus;
  createdAt: string;
  emailVerifiedAt: string | null;
  profileCompletedAt: string | null;
  idVerified: boolean;
}

/** Backend role -> dashboard label. Users who haven't picked a role yet are 'Unassigned'. */
function toRole(role: BackendUser['role']): UserRole {
  switch (role) {
    case 'military_family':
      return 'Military';
    case 'landlord':
      return 'Landlord';
    case 'service_provider':
      return 'Service Provider';
    default:
      return 'Unassigned';
  }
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
  async list(params: ListQueryParams & UserListFilters = {}) {
    const res = await http.get<BackendPage<BackendUser>>('/admin/users', {
      query: { ...listQuery(params), role: params.role, status: params.status },
    });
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