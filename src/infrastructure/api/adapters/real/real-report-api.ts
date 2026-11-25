import { http } from '../../http/http-client';
import { listQuery, toPaginated, type BackendPage } from './shared';
import type { ReportApi } from '@/features/reports/api/report-api';
import type { ListQueryParams } from '../../types/pagination';
import type {
  Report,
  ReportAction,
  ReportListFilters,
  ReportListItem,
  ReportPriority,
  ReportStatus,
  ReportTarget,
  ReportTargetType,
} from '@/entities/report/model/types';

interface BackendReport {
  id: string;
  targetType: ReportTargetType;
  targetId?: string | null;
  priority: ReportPriority;
  status: ReportStatus;
  description: string;
  createdAt: string;
  archivedAt?: string | null;
  target?: ReportTarget | null;
  reporter?: { name?: string | null; email?: string | null } | null;
  timeline?: { id: string; title: string; actor: string; occurredAt: string }[];
}

const summaryOf = (text: string) => (text.length > 90 ? `${text.slice(0, 87)}…` : text);

function toItem(r: BackendReport): ReportListItem {
  return {
    id: r.id,
    reporterName: r.reporter?.name ?? 'Unknown user',
    targetType: r.targetType,
    priority: r.priority,
    status: r.status,
    summary: summaryOf(r.description),
    createdAt: r.createdAt,
    archivedAt: r.archivedAt ?? null,
  };
}

function toReport(r: BackendReport): Report {
  return {
    ...toItem(r),
    description: r.description,
    targetId: r.targetId ?? null,
    reporterEmail: r.reporter?.email ?? '',
    target: r.target ?? null,
    timeline: [...(r.timeline ?? [])].sort(
      (a, b) => new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime(),
    ),
  };
}

export class RealReportApi implements ReportApi {
  async list(params: ListQueryParams & ReportListFilters = {}) {
    const res = await http.get<BackendPage<BackendReport>>('/admin/reports', {
      query: {
        ...listQuery(params),
        status: params.status,
        priority: params.priority,
        targetType: params.targetType,
        archived: params.archived ? true : undefined,
      },
    });
    return toPaginated(res, toItem);
  }

  async getById(id: string) {
    return toReport(await http.get<BackendReport>(`/admin/reports/${id}`));
  }

  async addNote(id: string, title: string) {
    await http.post(`/admin/reports/${id}/timeline`, { title });
    return this.getById(id);
  }

  async setArchived(id: string, archived: boolean) {
    await http.patch(`/admin/reports/${id}/${archived ? 'archive' : 'unarchive'}`, {});
    return this.getById(id);
  }

  async takeAction(id: string, action: ReportAction, note?: string) {
    await http.post(`/admin/reports/${id}/action`, { action, note: note || undefined });
    return this.getById(id);
  }

  async resolve(id: string) {
    await http.patch(`/admin/reports/${id}/resolve`, {});
    return this.getById(id);
  }
}
