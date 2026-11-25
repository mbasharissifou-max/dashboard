'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';

function ReasonForm({
  description,
  confirmLabel,
  isLoading,
  required,
  onCancel,
  onConfirm,
}: {
  description?: string;
  confirmLabel: string;
  isLoading?: boolean;
  required: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const trimmed = reason.trim();
  const valid = !required || trimmed.length >= 5;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onConfirm(trimmed);
      }}
      className="space-y-4"
    >
      {description && <p className="text-sm text-text-muted">{description}</p>}
      <div>
        <label htmlFor="reason-input" className="text-[10px] font-black uppercase tracking-wide text-text-muted">
          Reason{required ? '' : ' (optional)'}
        </label>
        <textarea
          id="reason-input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          maxLength={500}
          placeholder="Explain what needs to change. The user will see this."
          className="mt-1.5 w-full rounded-control border border-slate-200 p-3 text-sm text-navy focus:border-navy focus:outline-none"
        />
        {required && trimmed.length > 0 && trimmed.length < 5 && (
          <p className="mt-1 text-xs font-semibold text-danger">Please enter at least 5 characters.</p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" isLoading={isLoading} disabled={!valid}>
          {confirmLabel}
        </Button>
      </div>
    </form>
  );
}

/** Asks the admin for a reason before a destructive decision (reject, remove, ...). */
export function ReasonDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  isLoading,
  required = true,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  required?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <ReasonForm
        description={description}
        confirmLabel={confirmLabel}
        isLoading={isLoading}
        required={required}
        onCancel={onClose}
        onConfirm={onConfirm}
      />
    </Dialog>
  );
}
