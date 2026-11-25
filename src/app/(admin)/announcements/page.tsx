'use client';

import { useState } from 'react';
import {
  Megaphone,
  Plus,
  Trash2,
  Calendar,
  AlertCircle,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { errorMessage } from '@/shared/lib/error-message';
import { toast } from '@/shared/lib/toast';
import {
  useAnnouncements,
  useCreateAnnouncement,
  useUpdateAnnouncement,
  useDeleteAnnouncement,
} from '@/features/announcements/hooks/use-announcements';
import type {
  AnnouncementItem,
  CreateAnnouncementDto,
} from '@/features/announcements/api/announcements-api';

const AUDIENCE_LABELS: Record<string, string> = {
  all: 'All Users',
  military_family: 'Military Families',
  landlord: 'Landlords',
  service_provider: 'Service Providers',
};

const AUDIENCE_COLORS: Record<string, string> = {
  all: 'bg-navy/10 text-navy border-navy/20',
  military_family: 'bg-blue-100 text-blue-800 border-blue-200',
  landlord: 'bg-amber-100 text-amber-800 border-amber-200',
  service_provider: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export default function AnnouncementsPage() {
  const { data: announcements = [], isLoading } = useAnnouncements();
  const createMut = useCreateAnnouncement();
  const updateMut = useUpdateAnnouncement();
  const deleteMut = useDeleteAnnouncement();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('normal');
  const [audience, setAudience] = useState<'all' | 'military_family' | 'landlord' | 'service_provider'>('all');
  const [attachmentUrl, setAttachmentUrl] = useState('');

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createMut.mutateAsync({
        title,
        content,
        priority,
        audience,
        attachmentUrl: attachmentUrl.trim() || undefined,
      });
      toast.success('Announcement published successfully');
      setIsCreateOpen(false);
      setTitle('');
      setContent('');
      setAttachmentUrl('');
    } catch (err) {
      toast.error('Failed to create announcement', errorMessage(err));
    }
  }

  async function handleToggleActive(item: AnnouncementItem) {
    try {
      await updateMut.mutateAsync({
        id: item.id,
        dto: { isActive: !item.isActive },
      });
      toast.success(`Announcement ${item.isActive ? 'hidden' : 'activated'}`);
    } catch {
      toast.error('Failed to update announcement');
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this announcement permanently?')) return;
    try {
      await deleteMut.mutateAsync(id);
      toast.success('Announcement deleted');
    } catch {
      toast.error('Failed to delete announcement');
    }
  }

  return (
    <div className="flex-1 p-6 lg:p-8">
      <TopBar title="Announcement Management" />
      <div className="mb-6 flex justify-between items-center">
        <div>
          <p className="text-sm text-text-muted">
            Broadcast critical updates, policy changes, and notifications to military families, landlords, and service providers.
          </p>
          <p className="text-xs text-text-muted mt-1">
            Total active announcements: <span className="font-bold text-navy">{announcements.filter(a => a.isActive).length}</span>
          </p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          className="bg-gold text-navy font-bold hover:bg-gold/90"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Announcement
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted/40 text-xs uppercase text-text-muted">
              <tr>
                <th className="p-4">Announcement</th>
                <th className="p-4">Target Audience</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Published Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {announcements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-text-muted">
                    No announcements published yet. Click &quot;Create Announcement&quot; to send one out.
                  </td>
                </tr>
              ) : (
                announcements.map((a) => (
                  <tr key={a.id} className="hover:bg-surface-muted/20">
                    <td className="p-4">
                      <p className="font-bold text-navy">{a.title}</p>
                      <p className="line-clamp-2 max-w-md text-xs text-text-muted mt-0.5">
                        {a.content}
                      </p>
                      {a.attachmentUrl && (
                        <a
                          href={a.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-block text-[11px] text-blue-600 underline"
                        >
                          Attachment Link
                        </a>
                      )}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          AUDIENCE_COLORS[a.audience] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {AUDIENCE_LABELS[a.audience] || a.audience}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-xs font-bold uppercase ${
                          a.priority === 'urgent'
                            ? 'bg-rose-100 text-rose-800'
                            : a.priority === 'info'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {a.priority}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-text-muted">
                      {new Date(a.publishedAt).toLocaleDateString('en-US', {
                        dateStyle: 'medium',
                      })}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${
                          a.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {a.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleToggleActive(a)}
                        >
                          {a.isActive ? 'Hide' : 'Show'}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(a.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal: Create Announcement */}
      <Dialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Broadcast New Announcement"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. PCS Season Housing Updates & BAH Adjustments"
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Target Audience
              </label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as AnnouncementItem['audience'])}
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              >
                <option value="all">All Platform Users</option>
                <option value="military_family">Military Families Only</option>
                <option value="landlord">Landlords Only</option>
                <option value="service_provider">Service Providers Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              >
                <option value="normal">Normal</option>
                <option value="urgent">Urgent Alert</option>
                <option value="info">Information</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Content / Details
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder="Write the full announcement text here..."
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Attachment or External Resource URL (Optional)
            </label>
            <input
              type="url"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
            />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMut.isPending}
              className="bg-gold text-navy font-bold hover:bg-gold/90"
            >
              {createMut.isPending ? 'Publishing...' : 'Publish Announcement'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
