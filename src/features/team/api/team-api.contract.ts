import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type {
  TeamMember,
  TeamMemberListItem,
  InviteAdminPayload,
  UpdatePermissionsPayload,
} from '@/entities/team-member/model/types';
import type { AuditLogEntry } from '@/entities/audit-log/model/types';

/**
 * Contract the UI depends on. `MockTeamApi` implements this today; a
 * `RealTeamApi` backed by the NestJS backend implements the same contract
 * later — no UI code changes when it does.
 *
 * Backend notes (for the real adapter):
 * - `invite` sends an email invite; the member starts in `invited` status
 *   until they set a password.
 * - `updatePermissions` / `suspend` / `remove` must all reject with 403 if
 *   `id` refers to the `owner` account — enforce server-side, not just in
 *   the UI, since this is a security boundary.
 * - `suspend` and `remove` must revoke every active session/token for that
 *   admin server-side (e.g. bump a `tokenVersion` on the user row that's
 *   checked on every authenticated request) so access is cut immediately,
 *   not just on next token expiry.
 */
export interface TeamApi {
  list(params?: ListQueryParams): Promise<PaginatedResponse<TeamMemberListItem>>;
  getById(id: string): Promise<TeamMember>;
  invite(payload: InviteAdminPayload): Promise<TeamMember>;
  updatePermissions(id: string, payload: UpdatePermissionsPayload): Promise<TeamMember>;
  suspend(id: string): Promise<TeamMember>;
  reactivate(id: string): Promise<TeamMember>;
  remove(id: string): Promise<void>;
  listActivityLog(params?: ListQueryParams): Promise<PaginatedResponse<AuditLogEntry>>;
}
