'use client';

import { use } from 'react';
import { Star, Briefcase, Clock, Monitor, Building2, MapPin, DollarSign, Award, GraduationCap } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { useJobListing } from '@/features/employment/hooks/use-employment';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function JobListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: job, isLoading, error } = useJobListing(id);

  if (isLoading) {
    return (
      <>
        <TopBar title="Job Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !job) {
    return (
      <>
        <TopBar title="Job Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that job listing."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar title="Job Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Job Listings', href: '/job-listings' }, { label: job.position }]} />

        <div className="mt-4 space-y-4">
          <Card>
            <div className="flex items-start gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy text-white">
                <Briefcase className="h-7 w-7" aria-hidden />
              </span>
              <div>
                <span className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-navy">{job.company}</h2>
                  {job.verified && (
                    <span className="rounded-full bg-info-bg px-2.5 py-0.5 text-xs font-bold text-navy">✓ Verified</span>
                  )}
                </span>
                <p className="mt-0.5 text-sm text-text-muted">{job.position}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-text-muted">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden />
                  {job.rating} ({job.reviewCount} reviews)
                </p>
                <div className="mt-2 flex gap-2">
                  {job.remote && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">Remote</span>
                  )}
                  {job.militaryFriendly && (
                    <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-bold text-warning">
                      ★ Military Friendly
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardEyebrow>Job Information</CardEyebrow>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoRow icon={Briefcase} label="Position" value={job.position} />
              <InfoRow icon={Clock} label="Employment Type" value={job.employmentType} />
              <InfoRow icon={Monitor} label="Work Mode" value={job.workMode} />
              <InfoRow icon={Building2} label="Industry" value={job.industry} />
              <InfoRow icon={MapPin} label="Location" value={job.location} />
              <InfoRow icon={DollarSign} label="Salary" value={job.salaryRange} />
              <InfoRow icon={Award} label="Experience" value={job.experience} />
              <InfoRow icon={GraduationCap} label="Qualification" value={job.qualification} />
            </div>
          </Card>

          <Card>
            <CardEyebrow>About This Job</CardEyebrow>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{job.about}</p>
          </Card>

          <Card>
            <CardEyebrow>Benefits &amp; Perks</CardEyebrow>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.benefits.map((b) => (
                <span key={b} className="rounded-full bg-app-bg px-3 py-1.5 text-xs font-semibold text-navy">
                  {b}
                </span>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Briefcase; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-app-bg text-navy">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span>
        <p className="text-xs text-text-muted">{label}</p>
        <p className="text-sm font-bold text-navy">{value}</p>
      </span>
    </div>
  );
}
