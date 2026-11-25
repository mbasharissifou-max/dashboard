export type ReportStatus = 'pending' | 'resolved';
export type ReportPriority = 'low' | 'normal' | 'high';
export type ReportTargetType = 'property' | 'user' | 'resource' | 'other';

export interface ReportTimelineEntry {
  id: string;
  title: string;
  actor: string;
  occurredAt: string;
}

export interface ReportListItem {
  id: string;
  reporterName: string;
  targetType: ReportTargetType;
  priority: ReportPriority;
  status: ReportStatus;
  summary: string;
  createdAt: string;
  archivedAt: string | null;
}

export interface ReportTarget {
  type: ReportTargetType;
  id: string | null;
  label: string | null;
  /** False when the reported item was deleted or never existed. */
  exists: boolean;
  status?: string;
}

export type ReportAction = 'suspend_user' | 'remove_listing';

export interface Report extends ReportListItem {
  description: string;
  targetId: string | null;
  reporterEmail: string;
  target: ReportTarget | null;
  timeline: ReportTimelineEntry[];
}

export interface ReportListFilters {
  status?: ReportStatus;
  priority?: ReportPriority;
  targetType?: ReportTargetType;
  archived?: boolean;
}
