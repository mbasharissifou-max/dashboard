import { ApiError } from '../../errors/api-error';
import { applySearch, paginate, simulateLatency } from './mock-behavior';
import { mockStore } from './data/mock-store';
import type { VerificationApi, ListVerificationsParams } from '@/features/verification/api/verification-api.contract';
import type { Verification, VerificationListItem } from '@/entities/verification/model/types';

function toListItem(v: Verification): VerificationListItem {
  return {
    id: v.id,
    applicantName: v.applicantName,
    businessName: v.businessName,
    type: v.type,
    status: v.status,
    submittedAt: v.submittedAt,
  };
}

export class MockVerificationApi implements VerificationApi {
  async list(params: ListVerificationsParams = {}) {
    await simulateLatency();

    let items = mockStore.verifications;
    if (params.type) {
      items = items.filter((v) => v.type === params.type);
    }
    items = applySearch(items, params.search, (v) => `${v.applicantName} ${v.businessName}`);

    const listItems = items.map(toListItem);
    return paginate(listItems, params);
  }

  async getById(id: string) {
    await simulateLatency();
    const found = mockStore.verifications.find((v) => v.id === id);
    if (!found) throw ApiError.notFound('Verification');
    return found;
  }

  async approve(id: string) {
    await simulateLatency(300, 700);
    const found = mockStore.verifications.find((v) => v.id === id);
    if (!found) throw ApiError.notFound('Verification');
    if (found.status === 'approved') {
      throw ApiError.conflict('This verification has already been approved.');
    }
    found.status = 'approved';
    found.reviewedAt = new Date().toISOString();
    found.rejectionReason = undefined;
    return found;
  }

  async reject(id: string, reason?: string) {
    await simulateLatency(300, 700);
    const found = mockStore.verifications.find((v) => v.id === id);
    if (!found) throw ApiError.notFound('Verification');
    if (found.status === 'rejected') {
      throw ApiError.conflict('This verification has already been rejected.');
    }
    found.status = 'rejected';
    found.reviewedAt = new Date().toISOString();
    found.rejectionReason = reason;
    return found;
  }
}
