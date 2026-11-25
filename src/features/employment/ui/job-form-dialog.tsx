'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import type { JobFormValues } from '@/entities/employment/model/types';
import type { CreateJobDto } from '../api/employment-api';

const FIELD_CLASS = 'mt-1 w-full rounded-control border border-border-subtle p-2 text-sm';
const LABEL_CLASS = 'block text-xs font-bold uppercase text-navy';

const EMPTY_JOB: JobFormValues = {
  position: '',
  company: '',
  location: '',
  workMode: 'hybrid',
  employmentType: 'full_time',
  salaryMin: 55000,
  salaryMax: 75000,
  clearance: 'none',
  industry: '',
  experience: '',
  qualification: '',
  about: '',
  isMilitaryFriendly: true,
  benefits: ['Healthcare', '401(k) Match', 'Paid Parental Leave'],
  applyLink: '',
  applicationDeadline: '',
  expiresAt: '',
};

function JobForm({
  initial,
  isEdit,
  isSaving,
  onSubmit,
  onClose,
}: {
  initial: JobFormValues;
  isEdit: boolean;
  isSaving: boolean;
  onSubmit: (dto: CreateJobDto) => Promise<void>;
  onClose: () => void;
}) {
  const [f, setF] = useState(initial);
  const [benefitsText, setBenefitsText] = useState(initial.benefits.join(', '));
  const [salaryMin, setSalaryMin] = useState(initial.salaryMin === null ? '' : String(initial.salaryMin));
  const [salaryMax, setSalaryMax] = useState(initial.salaryMax === null ? '' : String(initial.salaryMax));
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof JobFormValues>(key: K, value: JobFormValues[K]) => setF((cur) => ({ ...cur, [key]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const min = salaryMin.trim() === '' ? undefined : Number(salaryMin);
    const max = salaryMax.trim() === '' ? undefined : Number(salaryMax);
    if ((min !== undefined && (!Number.isInteger(min) || min < 0)) || (max !== undefined && (!Number.isInteger(max) || max < 0))) {
      setError('Salary must be a whole number of dollars.');
      return;
    }
    if (min !== undefined && max !== undefined && min > max) {
      setError('Minimum salary cannot be higher than the maximum.');
      return;
    }
    try {
      await onSubmit({
        position: f.position.trim(),
        company: f.company.trim(),
        location: f.location.trim(),
        workMode: f.workMode,
        employmentType: f.employmentType,
        salaryMin: min,
        salaryMax: max,
        clearance: f.clearance,
        industry: f.industry.trim(),
        experience: f.experience.trim(),
        qualification: f.qualification.trim(),
        about: f.about.trim(),
        isMilitaryFriendly: f.isMilitaryFriendly,
        benefits: benefitsText
          .split(',')
          .map((b) => b.trim())
          .filter(Boolean),
        applyLink: f.applyLink.trim(),
        applicationDeadline: f.applicationDeadline || (isEdit ? null : undefined),
        expiresAt: f.expiresAt || (isEdit ? null : undefined),
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save this job.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
      {error && (
        <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="job-position" className={LABEL_CLASS}>Position Title</label>
          <input id="job-position" type="text" value={f.position} onChange={(e) => set('position', e.target.value)} className={FIELD_CLASS} required minLength={2} />
        </div>
        <div>
          <label htmlFor="job-company" className={LABEL_CLASS}>Company / Organization</label>
          <input id="job-company" type="text" value={f.company} onChange={(e) => set('company', e.target.value)} className={FIELD_CLASS} required />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="job-mode" className={LABEL_CLASS}>Work Mode</label>
          <select id="job-mode" value={f.workMode} onChange={(e) => set('workMode', e.target.value as JobFormValues['workMode'])} className={FIELD_CLASS}>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
        </div>
        <div>
          <label htmlFor="job-type" className={LABEL_CLASS}>Type</label>
          <select id="job-type" value={f.employmentType} onChange={(e) => set('employmentType', e.target.value as JobFormValues['employmentType'])} className={FIELD_CLASS}>
            <option value="full_time">Full-time</option>
            <option value="part_time">Part-time</option>
            <option value="contract">Contract</option>
          </select>
        </div>
        <div>
          <label htmlFor="job-clearance" className={LABEL_CLASS}>Clearance</label>
          <select id="job-clearance" value={f.clearance} onChange={(e) => set('clearance', e.target.value as JobFormValues['clearance'])} className={FIELD_CLASS}>
            <option value="none">None</option>
            <option value="secret">Secret</option>
            <option value="top_secret">Top Secret</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="job-smin" className={LABEL_CLASS}>Salary Min ($)</label>
          <input id="job-smin" type="number" step="1000" min={0} value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} className={FIELD_CLASS} />
        </div>
        <div>
          <label htmlFor="job-smax" className={LABEL_CLASS}>Salary Max ($)</label>
          <input id="job-smax" type="number" step="1000" min={0} value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} className={FIELD_CLASS} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="job-location" className={LABEL_CLASS}>Location</label>
          <input id="job-location" type="text" value={f.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Fort Liberty, NC or Remote" className={FIELD_CLASS} required />
        </div>
        <div>
          <label htmlFor="job-industry" className={LABEL_CLASS}>Industry</label>
          <input id="job-industry" type="text" value={f.industry} onChange={(e) => set('industry', e.target.value)} className={FIELD_CLASS} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="job-exp" className={LABEL_CLASS}>Experience</label>
          <input id="job-exp" type="text" value={f.experience} onChange={(e) => set('experience', e.target.value)} className={FIELD_CLASS} />
        </div>
        <div>
          <label htmlFor="job-qual" className={LABEL_CLASS}>Qualification</label>
          <input id="job-qual" type="text" value={f.qualification} onChange={(e) => set('qualification', e.target.value)} className={FIELD_CLASS} />
        </div>
      </div>

      <div>
        <label htmlFor="job-about" className={LABEL_CLASS}>Job Description &amp; Qualifications</label>
        <textarea id="job-about" value={f.about} onChange={(e) => set('about', e.target.value)} rows={4} className={FIELD_CLASS} required />
      </div>

      <div>
        <label htmlFor="job-benefits" className={LABEL_CLASS}>Benefits (comma separated)</label>
        <input id="job-benefits" type="text" value={benefitsText} onChange={(e) => setBenefitsText(e.target.value)} className={FIELD_CLASS} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="job-link" className={LABEL_CLASS}>Apply link</label>
          <input id="job-link" type="text" value={f.applyLink} onChange={(e) => set('applyLink', e.target.value)} className={FIELD_CLASS} />
        </div>
        <div>
          <label htmlFor="job-deadline" className={LABEL_CLASS}>Application deadline</label>
          <input id="job-deadline" type="date" value={f.applicationDeadline} onChange={(e) => set('applicationDeadline', e.target.value)} className={FIELD_CLASS} />
        </div>
        <div>
          <label htmlFor="job-expires" className={LABEL_CLASS}>Listing expires</label>
          <input id="job-expires" type="date" value={f.expiresAt} onChange={(e) => set('expiresAt', e.target.value)} className={FIELD_CLASS} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" id="milFriendly" checked={f.isMilitaryFriendly} onChange={(e) => set('isMilitaryFriendly', e.target.checked)} className="h-4 w-4 rounded border-border-subtle" />
        <label htmlFor="milFriendly" className="text-xs font-semibold text-navy">
          Military Spouse &amp; Veteran Friendly Employer
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSaving} className="bg-gold font-bold text-navy hover:bg-gold/90">
          {isEdit ? 'Save Changes' : 'Publish Job Listing'}
        </Button>
      </div>
    </form>
  );
}

export function JobFormDialog({
  open,
  initial,
  isSaving,
  onSubmit,
  onClose,
}: {
  open: boolean;
  /** Existing values to edit; null/undefined to post a new job. */
  initial?: JobFormValues | null;
  isSaving: boolean;
  onSubmit: (dto: CreateJobDto) => Promise<void>;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={initial ? 'Edit Job Listing' : 'Post New Spouse Job Opportunity'} className="max-w-2xl">
      <JobForm initial={initial ?? EMPTY_JOB} isEdit={Boolean(initial)} isSaving={isSaving} onSubmit={onSubmit} onClose={onClose} />
    </Dialog>
  );
}
