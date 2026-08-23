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
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', href: '/', icon: LayoutDashboard }],
  },
  {
    label: 'Management',
    items: [
      { label: 'User Management', href: '/users', icon: Users },
      { label: 'Properties', href: '/properties', icon: Building2 },
      { label: 'Verification', href: '/verification', icon: ShieldCheck },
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
    items: [{ label: 'Settings', href: '/settings', icon: Settings }],
  },
];
