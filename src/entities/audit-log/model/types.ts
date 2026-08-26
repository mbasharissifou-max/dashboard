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
  | 'property_status_changed';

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
