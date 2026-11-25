export type AuditAction =
  | 'admin_invited'
  | 'admin_permissions_updated'
  | 'admin_suspended'
  | 'admin_reactivated'
  | 'admin_removed'
  | 'user_suspended'
  | 'user_reactivated'
  | 'verification_approved'
  | 'verification_rejected'
  | 'property_status_changed'
  | 'job_listing_approved'
  | 'job_listing_rejected'
  | 'job_listing_modified'
  | 'event_modified'
  | 'career_event_modified'
  | 'installation_modified'
  | 'utility_provider_modified'
  | 'report_actioned';

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  action: AuditAction;
  /** Human-readable summary, e.g. "Suspended admin Sarah Khan". */
  description: string;
  targetName?: string;
  createdAt: string;
}
