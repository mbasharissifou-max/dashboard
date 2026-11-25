'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { format } from 'date-fns';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { StatusBadge } from '@/shared/ui/status-badge';
import { DetailField } from '@/shared/ui/detail-field';
import { DocumentRow } from '@/shared/ui/document-row';
import {
  useVerification,
  useApproveVerification,
  useRejectVerification,
} from '@/features/verification/hooks/use-verifications';
import { ReasonDialog } from '@/shared/ui/reason-dialog';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function VerificationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: verification, isLoading, error } = useVerification(id);
  const approve = useApproveVerification();
  const reject = useRejectVerification();
  const [actionError, setActionError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);

  async function handleApprove() {
    setActionError(null);
    try {
      await approve.mutateAsync(id);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not approve this verification.');
    }
  }

  async function handleReject(reason: string) {
    setActionError(null);
    try {
      await reject.mutateAsync({ id, reason });
      setRejecting(false);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Could not reject this verification.');
    }
  }

  if (isLoading) {
    return (
      <>
        <TopBar title="Verification Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !verification) {
    return (
      <>
        <TopBar title="Verification Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that verification."}
            </p>
            <button
              type="button"
              onClick={() => router.push('/verification')}
              className="mt-3 text-sm font-bold text-gold hover:underline"
            >
              Back to Verification Management
            </button>
          </Card>
        </main>
      </>
    );
  }

  const isBusy = approve.isPending || reject.isPending;
  const canAct = verification.status === 'pending';

  return (
    <>
      <TopBar title="Verification Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb
          items={[
            { label: 'Verification', href: '/verification' },
            { label: verification.applicantName },
          ]}
        />

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <Card>
              <CardEyebrow>Business Information</CardEyebrow>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailField label="Applicant" value={verification.applicantName} />
                <DetailField label="Business Name" value={verification.businessName} />
                <DetailField
                  label="Verification Type"
                  value={verification.type === 'landlord' ? 'Landlord' : verification.type === 'service_provider' ? 'Service Provider' : verification.type}
                />
                <DetailField
                  label="Date Submitted"
                  value={format(new Date(verification.submittedAt), 'MMM d, yyyy')}
                />
              </div>
            </Card>

            <Card>
              <CardEyebrow>Business Verification Document</CardEyebrow>
              <div className="mt-4">
                {verification.businessDocuments.map((doc) => (
                  <DocumentRow key={doc.id} label={doc.label} />
                ))}
              </div>
            </Card>

            <Card>
              <CardEyebrow>Identity Verification Document</CardEyebrow>
              <div className="mt-4">
                {verification.identityDocuments.map((doc) => (
                  <DocumentRow key={doc.id} label={doc.label} />
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardEyebrow>Current Status</CardEyebrow>
              <div className="mt-3">
                <StatusBadge status={verification.status} />
              </div>
            </Card>

            <Card className="space-y-3">
              {actionError && (
                <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
                  {actionError}
                </p>
              )}
              {canAct ? (
                <>
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={handleApprove}
                    isLoading={approve.isPending}
                    disabled={isBusy}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden />
                    Approve
                  </Button>
                  <Button
                    variant="danger"
                    className="w-full"
                    onClick={() => setRejecting(true)}
                    isLoading={reject.isPending}
                    disabled={isBusy}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                    Reject
                  </Button>
                </>
              ) : (
                <p className="text-sm text-text-muted">
                  This verification was already {verification.status}
                  {verification.reviewedAt ? ` on ${format(new Date(verification.reviewedAt), 'MMM d, yyyy')}` : ''}.
                </p>
              )}
            </Card>
          </div>
        </div>
        <ReasonDialog
          open={rejecting}
          title="Reject this verification"
          description="The applicant is notified and sees this reason."
          confirmLabel="Reject Verification"
          isLoading={reject.isPending}
          onClose={() => setRejecting(false)}
          onConfirm={handleReject}
        />
      </main>
    </>
  );
}