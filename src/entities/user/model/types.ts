export type UserRole = 'Military' | 'Landlord' | 'Service Provider' | 'Unassigned';
export type UserStatus = 'active' | 'pending' | 'suspended';

export interface UserActivityItem {
  id: string;
  text: string;
  time: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  joinedAt: string;
  emailVerified: boolean;
  idVerified: boolean;
  recentActivity: UserActivityItem[];
}

export interface AppUserListItem {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  joinedAt: string;
}