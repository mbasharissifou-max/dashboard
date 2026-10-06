import { http } from '../../http/http-client';
import { listQuery, toPaginated, type BackendPage } from './shared';
import type { ListVerificationsParams, VerificationApi } from '@/features/verification/api/verification-api.contract';
import type {
  Verification,
  VerificationDocument,
  VerificationListItem,
  VerificationStatus,
  VerificationType,
} from '@/entities/verification/model/types';

interface BackendVerification {
  id: string;
  type: VerificationType;
  status: VerificationStatus;
  businessName?: string | null;
  submittedAt: string;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  user?: { name: string; email: string } | null;
  documents?: { id: string; kind: 'business' | 'identity'; label: string; fileUrl: string }[];
}

function toListItem(v: BackendVerification): VerificationListItem {
  return {
    id: v.id,
    applicantName: v.user?.name ?? 'Unknown applicant',
    businessName: v.businessName ?? '',
    type: v.type,
    status: v.status,
    submittedAt: v.submittedAt,
  };
}

function toVerification(v: BackendVerification): Verification {
  const docs = v.documents ?? [];
  const pick = (kind: 'business' | 'identity'): VerificationDocument[] =>
    docs.filter((d) => d.kind === kind).map((d) => ({ id: d.id, label: d.label, fileUrl: d.fileUrl }));
  return {
    ...toListItem(v),
    reviewedAt: v.reviewedAt ?? undefined,
    rejectionReason: v.rejectionReason ?? undefined,
    businessDocuments: pick('business'),
    identityDocuments: pick('identity'),
  };
}

export class RealVerificationApi implements VerificationApi {
  async list(params: ListVerificationsParams = {}) {
    const res = await http.get<BackendPage<BackendVerification>>('/admin/verifications', {
      query: { ...listQuery(params), type: params.type },
    });
    return toPaginated(res, toListItem);
  }

  async getById(id: string) {
    return toVerification(await http.get<BackendVerification>(`/admin/verifications/${id}`));
  }

  async approve(id: string) {
    await http.patch(`/admin/verifications/${id}/approve`);
    return this.getById(id);
  }

  async reject(id: string, reason?: string) {
    await http.patch(`/admin/verifications/${id}/reject`, {
      reason: reason?.trim() || 'Rejected by admin.',
    });
    return this.getById(id);
  }
}
