import type { LucideIcon } from 'lucide-react';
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
      { label: 'User Management', href: '/users', icon: Users },
      { label: 'Properties', href: '/properties', icon: Building2 },
      { label: 'Services Marketplace', href: '/services', icon: Store },
      { label: 'Verification', href: '/verification', icon: ShieldCheck },
      { label: 'Events', href: '/events', icon: CalendarDays },
      { label: 'Announcements', href: '/announcements', icon: Megaphone },
      { label: 'Reports', href: '/reports', icon: Flag },
      { label: 'Utility Providers', href: '/utility-providers', icon: Zap },
    ],
  },
  {
    label: 'Employment',
    items: [{ label: 'Job Listings', href: '/job-listings', icon: Briefcase }],
  },
  {
    label: 'Platform',
    items: [
      { label: 'Installations', href: '/installations', icon: MapPin },
      { label: 'CMS', href: '/cms', icon: FileText },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Commissions & Rates', href: '/commissions', icon: Percent },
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
export function getNavSections(isOwnerUser: boolean): NavSection[] {
  if (isOwnerUser) return allNavSections;
  return allNavSections
    .map((section) => ({ ...section, items: section.items.filter((item) => !item.ownerOnly) }))
    .filter((section) => section.items.length > 0);
}
