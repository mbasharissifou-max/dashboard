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
}

export interface Report extends ReportListItem {
  description: string;
  targetId: string | null;
  reporterEmail: string;
  timeline: ReportTimelineEntry[];
}

export interface ReportListFilters {
  status?: ReportStatus;
  priority?: ReportPriority;
  targetType?: ReportTargetType;
}
