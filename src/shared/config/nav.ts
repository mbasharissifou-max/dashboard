import type { LucideIcon } from 'lucide-react';
import type { Permission } from '@/entities/team-member/model/types';
import {
  LayoutDashboard,
  Users,
  Building2,
  ShieldCheck,
  Zap,
  Briefcase,
  MapPin,
  FileText,
  Settings,
  UserCog,
  CalendarDays,
  Flag,
  Store,
  Percent,
  Megaphone,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
  /** When true, only the Owner/Super Admin sees this item — filter with isOwner() at render time. */
  ownerOnly?: boolean;
  /** Hidden for admins who lack this permission (owners always see it). */
  permission?: Permission;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

const allNavSections: NavSection[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', href: '/', icon: LayoutDashboard }],
  },
  {
    label: 'Management',
    items: [
      { label: 'User Management', href: '/users', icon: Users, permission: 'users:view' },
      { label: 'Properties', href: '/properties', icon: Building2, permission: 'properties:view' },
      { label: 'Services Marketplace', href: '/services', icon: Store, permission: 'marketplace:view' },
      { label: 'Verification', href: '/verification', icon: ShieldCheck, permission: 'verification:view' },
      { label: 'Events', href: '/events', icon: CalendarDays, permission: 'events:view' },
      { label: 'Announcements', href: '/announcements', icon: Megaphone, permission: 'announcements:view' },
      { label: 'Reports', href: '/reports', icon: Flag, permission: 'reports:view' },
      { label: 'Utility Providers', href: '/utility-providers', icon: Zap, permission: 'utility_providers:view' },
    ],
  },
  {
    label: 'Employment',
    items: [{ label: 'Job Listings', href: '/job-listings', icon: Briefcase, permission: 'job_listings:view' }],
  },
  {
    label: 'Platform',
    items: [
      { label: 'Installations', href: '/installations', icon: MapPin, permission: 'installations:view' },
      { label: 'CMS', href: '/cms', icon: FileText, permission: 'cms:view' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Commissions & Rates', href: '/commissions', icon: Percent, permission: 'marketplace:view' },
      { label: 'Team & Access', href: '/team', icon: UserCog, ownerOnly: true },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

/**
 * Filters ownerOnly items out for non-owner admins, then drops any section
 * left with zero items so empty headers don't render.
 *
 * NOTE: this is presentation only. The real access boundary is the
 * server-side check on each admin/team endpoint — hiding the link here
 * does not by itself stop a non-owner from hitting /team directly, so the
 * page-level guard matters just as much as this filter.
 */
export function getNavSections(isOwnerUser: boolean, permissions: Permission[] = []): NavSection[] {
  if (isOwnerUser) return allNavSections;
  return allNavSections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.ownerOnly && (!item.permission || permissions.includes(item.permission)),
      ),
    }))
    .filter((section) => section.items.length > 0);
}
