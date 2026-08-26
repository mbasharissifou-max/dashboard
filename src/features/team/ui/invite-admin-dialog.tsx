'use client';

import { useState } from 'react';
import { Dialog } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { PermissionMatrix } from './permission-matrix';
import { useInviteAdmin } from '../hooks/use-team';
import { ApiError } from '@/infrastructure/api/errors/api-error';
import type { Permission } from '@/entities/team-member/model/types';

export function InviteAdminDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [error, setError] = useState<string | null>(null);
  const invite = useInviteAdmin();

  function reset() {
    setName('');
    setEmail('');
    setPermissions([]);
    setError(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await invite.mutateAsync({ name, email, permissions });
      handleClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send this invite.');
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} title="Invite Admin" className="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
            {error}
          </p>
        )}
        <FormField
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. Jamie Rivera"
        />
        <FormField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="jamie@houseops.app"
        />
        <div>
          <p className="mb-2 text-[10px] font-black uppercase tracking-wide text-text-muted">Permissions</p>
          <PermissionMatrix value={permissions} onChange={setPermissions} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={invite.isPending}>
            Send Invite
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
