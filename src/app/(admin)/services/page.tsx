'use client';

import { useState } from 'react';
import {
  Store,
  Plus,
  ShieldCheck,
  ShieldAlert,
  Building2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ExternalLink,
  DollarSign,
  Tag,
  MapPin,
} from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Card } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { Tabs } from '@/shared/ui/tabs';
import { ReasonDialog } from '@/shared/ui/reason-dialog';
import { errorMessage } from '@/shared/lib/error-message';
import { toast } from '@/shared/lib/toast';
import {
  useServiceProviders,
  useServiceListings,
  useVerifyProvider,
  useCreateListingOnBehalf,
  useUpdateServiceListing,
  useDeleteServiceListing,
  useApproveListing,
  useRejectListing,
  useBookingsSummary,
} from '@/features/services/hooks/use-services';
import { BookingsPanel } from '@/features/services/components/bookings-panel';
import type {
  ServiceProviderItem,
  ServiceListingItem,
  CreateListingOnBehalfDto,
} from '@/features/services/api/services-api';

type ServicesTab = 'providers' | 'listings' | 'bookings';

const TAB_OPTIONS = [
  { value: 'providers', label: 'Service Providers' },
  { value: 'listings', label: 'All Service Listings' },
  { value: 'bookings', label: 'Bookings & Payments' },
];

const PAYOUT_LABEL: Record<string, string> = {
  none: 'Payouts not set up',
  onboarding: 'Setup unfinished',
  active: 'Payouts active',
  restricted: 'Payouts restricted',
};

const CATEGORY_COLORS: Record<string, string> = {
  moving: 'bg-blue-100 text-blue-700 border-blue-200',
  cleaning: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  storage: 'bg-amber-100 text-amber-700 border-amber-200',
  daycare: 'bg-purple-100 text-purple-700 border-purple-200',
  school: 'bg-indigo-100 text-indigo-700 border-indigo-200',
};

export default function ServicesPage() {
  const [activeTab, setActiveTab] = useState<ServicesTab>('providers');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<string>('');

  // Create form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'moving' | 'cleaning' | 'storage' | 'daycare' | 'school'>('moving');
  const [price, setPrice] = useState<number>(100);
  const [pricingType, setPricingType] = useState<'hourly' | 'fixed' | 'custom_quote'>('fixed');
  const [location, setLocation] = useState('');

  const { data: providers = [], isLoading: loadingProviders } = useServiceProviders();
  const { data: listings = [], isLoading: loadingListings } = useServiceListings();

  const verifyMut = useVerifyProvider();
  const createListingMut = useCreateListingOnBehalf();
  const updateListingMut = useUpdateServiceListing();
  const deleteListingMut = useDeleteServiceListing();
  const approveMut = useApproveListing();
  const rejectMut = useRejectListing();
  const [pendingOnly, setPendingOnly] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<ServiceListingItem | null>(null);

  function openCreateForProvider(providerId: string, defaultCategory?: CreateListingOnBehalfDto['category']) {
    setSelectedProviderId(providerId);
    if (defaultCategory) setCategory(defaultCategory);
    setIsCreateOpen(true);
  }

  async function handleCreateListing(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProviderId) {
      toast.error('Please select a service provider');
      return;
    }
    try {
      await createListingMut.mutateAsync({
        providerId: selectedProviderId,
        dto: {
          title,
          description,
          category,
          price: Number(price),
          pricingType,
          location,
        },
      });
      toast.success('Listing created successfully on behalf of provider!');
      setIsCreateOpen(false);
      setTitle('');
      setDescription('');
      setLocation('');
    } catch (err) {
      toast.error('Failed to create listing', errorMessage(err) || 'Check your input');
    }
  }

  async function handleToggleActive(item: ServiceListingItem) {
    try {
      await updateListingMut.mutateAsync({
        id: item.id,
        dto: { isActive: !item.isActive },
      });
      toast.success(`Listing ${item.isActive ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to update listing');
    }
  }

  async function handleDeleteListing(id: string) {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await deleteListingMut.mutateAsync(id);
      toast.success('Listing deleted');
    } catch {
      toast.error('Failed to delete listing');
    }
  }

  async function handleApprove(item: ServiceListingItem) {
    try {
      await approveMut.mutateAsync(item.id);
      toast.success('Listing approved');
    } catch (err) {
      toast.error('Failed to approve listing', errorMessage(err));
    }
  }

  async function handleReject(reason: string) {
    if (!rejectTarget) return;
    try {
      await rejectMut.mutateAsync({ id: rejectTarget.id, reason });
      toast.success('Listing rejected; the provider was notified');
      setRejectTarget(null);
    } catch (err) {
      toast.error('Failed to reject listing', errorMessage(err));
    }
  }

  async function handleToggleVerify(provider: ServiceProviderItem) {
    try {
      await verifyMut.mutateAsync({
        id: provider.id,
        isVerified: !provider.isVerified,
      });
      toast.success(
        provider.isVerified
          ? 'Provider verification revoked'
          : 'Provider verified successfully',
      );
    } catch {
      toast.error('Failed to update verification status');
    }
  }

  const { data: summary } = useBookingsSummary();
  const bookableCount = providers.filter((p) => p.bookable).length;
  const pendingListingsCount = listings.filter((l) => l.approvalStatus === 'pending').length;
  const visibleListings = pendingOnly
    ? listings.filter((l) => l.approvalStatus === 'pending')
    : listings;
  const activeListingsCount = listings.filter((l) => l.isActive).length;

  return (
    <div className="flex-1 p-6 lg:p-8">
      <TopBar title="Services Marketplace" />
      <div className="mb-4">
        <p className="text-sm text-text-muted">
          Manage service providers, oversee listings, and post services on behalf of providers.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
            Total Service Providers
          </p>
          <p className="mt-2 text-2xl font-black text-navy">{providers.length}</p>
          <p className="mt-1 text-xs text-text-muted">Across 5 service categories</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
            Active Listings
          </p>
          <p className="mt-2 text-2xl font-black text-emerald-600">
            {activeListingsCount} / {listings.length}
          </p>
          <p className="mt-1 text-xs text-text-muted">Available to military families</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
            Bookable Providers
          </p>
          <p className="mt-2 text-2xl font-black text-navy">
            {bookableCount} / {providers.length}
          </p>
          <p className="mt-1 text-xs text-text-muted">Verified and payouts set up</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
            Paid Bookings Volume
          </p>
          <p className="mt-2 text-2xl font-black text-gold">
            ${(summary?.gross ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-xs text-text-muted">Collected through Stripe</p>
        </Card>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          options={TAB_OPTIONS}
          value={activeTab}
          onChange={(v) => setActiveTab(v as ServicesTab)}
        />
        <Button
          onClick={() => {
            if (providers.length > 0) {
              openCreateForProvider(providers[0].id, providers[0].category);
            } else {
              toast.error('No service providers available yet to create listing for.');
            }
          }}
          className="bg-gold text-navy font-bold hover:bg-gold/90"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Listing on Behalf
        </Button>
      </div>

      {activeTab === 'providers' ? (
        <Card className="overflow-hidden">
          <div className="border-b border-border-subtle p-4 bg-surface-muted/30">
            <h3 className="font-bold text-navy">Registered Service Providers</h3>
            <p className="text-xs text-text-muted">
              Moving companies, Cleaning services, Storage facilities, Daycare centers, and Schools.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted/40 text-xs uppercase text-text-muted">
                <tr>
                  <th className="p-4">Provider / Business</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Payouts & Bookings</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {providers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-text-muted">
                      No service providers registered yet.
                    </td>
                  </tr>
                ) : (
                  providers.map((p) => (
                    <tr key={p.id} className="hover:bg-surface-muted/20">
                      <td className="p-4">
                        <p className="font-bold text-navy">{p.businessName}</p>
                        <p className="text-xs text-text-muted">
                          {p.user?.name} â€¢ {p.user?.email || p.contactEmail || 'No email'}
                        </p>
                        {p.isTopPerforming && (
                          <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            â˜… Top Performer (Reduced Fee)
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            CATEGORY_COLORS[p.category] || 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {p.category}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-navy">
                        {p.city || p.state ? `${p.city || ''}, ${p.state || ''}` : 'National / Remote'}
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-navy">â˜… {Number(p.rating || 5).toFixed(1)}</span>
                        <span className="text-xs text-text-muted"> ({p.reviewCount || 0})</span>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-navy">
                          {PAYOUT_LABEL[p.stripeAccountStatus ?? 'none'] ?? 'Not set up'}
                        </p>
                        <p className="text-xs text-text-muted">
                          {p.bookingCount ?? 0} {p.bookingCount === 1 ? 'booking' : 'bookings'}
                          {p.bookable ? ' · visible to families' : ' · hidden from families'}
                        </p>
                      </td>
                      <td className="p-4">
                        {p.isVerified ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                            <ShieldCheck className="h-3.5 w-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            <ShieldAlert className="h-3.5 w-3.5" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleToggleVerify(p)}
                            className="text-xs"
                          >
                            {p.isVerified ? 'Revoke' : 'Verify'}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => openCreateForProvider(p.id, p.category)}
                            className="bg-navy text-xs text-white hover:bg-navy/90"
                          >
                            + Post Listing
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
      ) : activeTab === 'bookings' ? (
        <BookingsPanel />
      ) : (
        <Card className="overflow-hidden">
          <div className="border-b border-border-subtle p-4 bg-surface-muted/30">
            <h3 className="font-bold text-navy">All Service Listings</h3>
            <p className="text-xs text-text-muted">
              Oversee and manage active service offerings across the military marketplace.
            </p>
            <label className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-navy">
              <input
                type="checkbox"
                checked={pendingOnly}
                onChange={(e) => setPendingOnly(e.target.checked)}
              />
              Pending approval only ({pendingListingsCount})
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted/40 text-xs uppercase text-text-muted">
                <tr>
                  <th className="p-4">Listing Title</th>
                  <th className="p-4">Provider</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price / Model</th>
                  <th className="p-4">Origin</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Approval</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {visibleListings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-text-muted">
                      {pendingOnly
                        ? 'No listings are waiting for approval.'
                        : 'No service listings found.'} Click &quot;Create Listing on Behalf&quot; to publish one.
                    </td>
                  </tr>
                ) : (
                  visibleListings.map((l) => (
                    <tr key={l.id} className="hover:bg-surface-muted/20">
                      <td className="p-4">
                        <p className="font-bold text-navy">{l.title}</p>
                        <p className="line-clamp-1 max-w-sm text-xs text-text-muted">
                          {l.description}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-navy">
                          {l.provider?.businessName || 'Provider'}
                        </p>
                        <p className="text-xs text-text-muted">{l.location || 'N/A'}</p>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            CATEGORY_COLORS[l.category] || 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {l.category}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="font-black text-navy">${Number(l.price).toFixed(2)}</p>
                        <p className="text-[11px] uppercase text-text-muted">
                          {l.pricingType || 'fixed'}
                        </p>
                      </td>
                      <td className="p-4">
                        {l.createdByAdmin ? (
                          <span className="inline-block rounded bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-800">
                            By Admin
                          </span>
                        ) : (
                          <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                            By Provider
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${
                            l.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {l.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${
                            l.approvalStatus === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : l.approvalStatus === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {l.approvalStatus === 'approved'
                            ? 'Approved'
                            : l.approvalStatus === 'rejected'
                              ? 'Rejected'
                              : 'Pending'}
                        </span>
                        {l.approvalStatus === 'rejected' && l.rejectionReason && (
                          <p className="mt-1 line-clamp-2 max-w-[200px] text-[11px] text-text-muted">
                            {l.rejectionReason}
                          </p>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {l.approvalStatus !== 'approved' && (
                            <Button
                              size="sm"
                              onClick={() => handleApprove(l)}
                              disabled={approveMut.isPending}
                              className="bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                              Approve
                            </Button>
                          )}
                          {l.approvalStatus !== 'rejected' && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setRejectTarget(l)}
                            >
                              Reject
                            </Button>
                          )}
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleToggleActive(l)}
                            title={l.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {l.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteListing(l.id)}
                            title="Delete listing"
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
      )}

      <ReasonDialog
        open={rejectTarget !== null}
        title="Reject listing"
        description={
          rejectTarget
            ? `Tell the provider why "${rejectTarget.title}" cannot be published yet.`
            : undefined
        }
        confirmLabel="Reject listing"
        isLoading={rejectMut.isPending}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleReject}
      />

      {/* Modal: Create Listing on Behalf */}
      <Dialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Service Listing on Behalf of Provider"
      >
        <form onSubmit={handleCreateListing} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Select Service Provider
            </label>
            <select
              value={selectedProviderId}
              onChange={(e) => setSelectedProviderId(e.target.value)}
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              required
            >
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.businessName} ({p.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Service Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CreateListingOnBehalfDto['category'])}
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
            >
              <option value="moving">Moving Company</option>
              <option value="cleaning">Cleaning Service</option>
              <option value="storage">Storage Facility</option>
              <option value="daycare">Daycare Center</option>
              <option value="school">School</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Listing Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full-Service Military Relocation & Packing"
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe what is included, schedule flexibility, guarantees..."
              className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Price ($ USD)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value))}
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-navy">
                Pricing Model
              </label>
              <select
                value={pricingType}
                onChange={(e) => setPricingType(e.target.value as NonNullable<CreateListingOnBehalfDto['pricingType']>)}
                className="mt-1 w-full rounded-control border border-border-subtle p-2 text-sm"
              >
                <option value="fixed">Fixed Price</option>
                <option value="hourly">Hourly Rate</option>
                <option value="custom_quote">Quote / Estimate</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-navy">
              Location / Service Area
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Fort Bragg / Fayetteville, NC or Nationwide"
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
              disabled={createListingMut.isPending}
              className="bg-gold text-navy font-bold hover:bg-gold/90"
            >
              {createListingMut.isPending ? 'Publishing...' : 'Publish Listing'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
