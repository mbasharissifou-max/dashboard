/**
 * A closed set of permission keys, not free-form strings. Each key maps to
 * a resource area already present in the admin panel (see `nav.ts`), split
 * into `view` (read-only access to that section) and `manage` (create /
 * edit / status-change actions within it).
 *
 * Kept as a flat enum (rather than fully-arbitrary per-action strings) so
 * the backend can validate membership cheaply and the UI can render a
 * fixed, predictable checkbox grid — while still giving the Owner granular,
 * per-admin control, which is what "customizable permissions" means here.
 */
export type Permission =
  | 'users:view'
  | 'users:manage'
  | 'properties:view'
  | 'properties:manage'
  | 'verification:view'
  | 'verification:manage'
  | 'utility_providers:view'
  | 'utility_providers:manage'
  | 'job_listings:view'
  | 'job_listings:manage'
  | 'installations:view'
  | 'installations:manage'
  | 'cms:view'
  | 'cms:manage'
  | 'marketplace:view'
  | 'marketplace:manage'
  | 'announcements:view'
  | 'announcements:manage'
  | 'events:view'
  | 'events:manage'
  | 'reports:view'
  | 'reports:manage';

export interface PermissionGroup {
  resource: string;
  label: string;
  view: Permission;
  manage: Permission;
}

/** Drives the permission matrix UI — one row per manageable resource. */
export const PERMISSION_GROUPS: PermissionGroup[] = [
  { resource: 'users', label: 'User Management', view: 'users:view', manage: 'users:manage' },
  { resource: 'properties', label: 'Properties', view: 'properties:view', manage: 'properties:manage' },
  { resource: 'verification', label: 'Verification', view: 'verification:view', manage: 'verification:manage' },
  {
    resource: 'utility_providers',
    label: 'Utility Providers',
    view: 'utility_providers:view',
    manage: 'utility_providers:manage',
  },
  { resource: 'job_listings', label: 'Job Listings', view: 'job_listings:view', manage: 'job_listings:manage' },
  { resource: 'installations', label: 'Installations', view: 'installations:view', manage: 'installations:manage' },
  { resource: 'cms', label: 'CMS', view: 'cms:view', manage: 'cms:manage' },
  {
    resource: 'marketplace',
    label: 'Services Marketplace & Commissions',
    view: 'marketplace:view',
    manage: 'marketplace:manage',
  },
  { resource: 'events', label: 'Events', view: 'events:view', manage: 'events:manage' },
  { resource: 'reports', label: 'Reports & Moderation', view: 'reports:view', manage: 'reports:manage' },
  {
    resource: 'announcements',
    label: 'Announcements',
    view: 'announcements:view',
    manage: 'announcements:manage',
  },
];

/**
 * `owner` is the single protected Super Admin account — always has every
 * permission implicitly, cannot be edited/removed/suspended by anyone
 * including itself via this UI, and never appears as a removable row.
 * `admin` is any invited team member scoped by `permissions`.
 */
export type TeamMemberRole = 'owner' | 'admin';
export type TeamMemberStatus = 'active' | 'invited' | 'suspended';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  status: TeamMemberStatus;
  permissions: Permission[];
  invitedAt: string;
  lastActiveAt?: string;
}

export interface TeamMemberListItem {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  status: TeamMemberStatus;
  permissionCount: number;
  lastActiveAt?: string;
}

export interface InviteAdminPayload {
  name: string;
  email: string;
  permissions: Permission[];
}

export interface UpdatePermissionsPayload {
  permissions: Permission[];
}
