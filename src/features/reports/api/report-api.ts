import { RealReportApi } from '@/infrastructure/api/adapters/real/real-report-api';
import type { ListQueryParams, PaginatedResponse } from '@/infrastructure/api/types/pagination';
import type { Report, ReportAction, ReportListFilters, ReportListItem } from '@/entities/report/model/types';

export interface ReportApi {
  list(params?: ListQueryParams & ReportListFilters): Promise<PaginatedResponse<ReportListItem>>;
  getById(id: string): Promise<Report>;
  addNote(id: string, title: string): Promise<Report>;
  resolve(id: string): Promise<Report>;
  setArchived(id: string, archived: boolean): Promise<Report>;
  takeAction(id: string, action: ReportAction, note?: string): Promise<Report>;
}



export const reportApi: ReportApi = new RealReportApi();
