'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Eye, Bookmark, MessageSquare, Flag, Download, PawPrint, Sofa, Zap } from 'lucide-react';
import { TopBar } from '@/shared/ui/topbar';
import { Breadcrumb } from '@/shared/ui/breadcrumb';
import { Card, CardEyebrow } from '@/shared/ui/card';
import { StatusBadge } from '@/shared/ui/status-badge';
import { DetailField } from '@/shared/ui/detail-field';
import { DocumentRow } from '@/shared/ui/document-row';
import { useProperty } from '@/features/properties/hooks/use-properties';
import { PropertyActionBar } from '@/features/properties/ui/property-action-bar';
import { PropertyActivityTimeline } from '@/features/properties/ui/property-activity-timeline';
import { ApiError } from '@/infrastructure/api/errors/api-error';

export default function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: property, isLoading, error } = useProperty(id);

  if (isLoading) {
    return (
      <>
        <TopBar title="Property Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <div className="h-64 animate-pulse rounded-card bg-slate-100" />
        </main>
      </>
    );
  }

  if (error || !property) {
    return (
      <>
        <TopBar title="Property Details" showBack />
        <main className="flex-1 bg-app-bg p-6">
          <Card className="text-center">
            <p className="text-sm font-bold text-navy">
              {error instanceof ApiError ? error.message : "We couldn't find that property."}
            </p>
          </Card>
        </main>
      </>
    );
  }

  const estTotal = property.baseRent + property.gasEstimate + property.hoa;

  return (
    <>
      <TopBar title="Property Details" showBack />
      <main className="flex-1 bg-app-bg p-6">
        <Breadcrumb items={[{ label: 'Properties', href: '/properties' }, { label: property.title }]} />

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Card>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={property.status} />
                <span className="text-xs font-semibold text-text-muted">{property.code}</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <DetailField label="Property Type" value={property.type} />
                <DetailField label="Monthly Rent" value={`$${property.monthlyRent.toLocaleString()}`} />
                <DetailField label="Beds / Baths" value={`${property.beds} bd · ${property.baths} ba`} />
                <DetailField label="Sq Ft" value={property.sqft.toLocaleString()} />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span key={a} className="rounded-full bg-app-bg px-2.5 py-1 text-xs font-semibold text-navy">
                    {a}
                  </span>
                ))}
              </div>
            </Card>

            <Card>
              <CardEyebrow>Full Address &amp; Location</CardEyebrow>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailField label="Address" value={property.address} />
                <DetailField label="City / State" value={property.cityState} />
                <DetailField label="Nearest Installation" value={property.nearestInstallation} />
                <DetailField label="Lease" value={property.leaseMonths ? `${property.leaseMonths} months` : property.leaseTerm} />
                <DetailField label="Available From" value={property.availableFrom} />
              </div>
            </Card>

            <Card>
              <CardEyebrow>Property Features</CardEyebrow>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailField label="Parking" value={property.parking} />
                <DetailField label="Laundry" value={property.laundry} />
                <DetailField label="Pets" value={property.petFriendly ? 'Pets allowed' : 'No pets specified'} />
                <DetailField label="Furnished" value={property.furnished ? 'Furnished' : 'Unfurnished'} />
              </div>
            </Card>

            <Card>
              <CardEyebrow>Photos</CardEyebrow>
              {property.images && property.images.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {property.images.map((src) => (
                    <a key={src} href={src} target="_blank" rel="noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="Property photo" className="h-32 w-full rounded-lg object-cover" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">The landlord did not upload any photos.</p>
              )}
            </Card>

            <Card>
              <CardEyebrow>Description</CardEyebrow>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{property.description || 'No description provided.'}</p>
            </Card>

            <Card>
              <CardEyebrow>Landlord Information</CardEyebrow>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                  {property.landlord.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}
                </span>
                <span>
                  <p className="font-bold text-navy">{property.landlord.name}</p>
                  <p className="text-xs text-text-muted">{property.landlord.company}</p>
                </span>
                {property.landlord.verified && (
                  <span className="ml-auto rounded-full bg-info-bg px-2.5 py-1 text-xs font-bold text-navy">Verified</span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailField label="Email" value={property.landlord.email} />
                <DetailField label="Phone" value={property.landlord.phone} />
              </div>
            </Card>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <Card className="p-3 text-center sm:p-5">
                <Eye className="mx-auto h-4 w-4 text-text-muted" aria-hidden />
                <p className="mt-1 truncate text-base font-black text-navy sm:text-xl">{property.views.toLocaleString()}</p>
                <p className="text-[10px] text-text-muted sm:text-xs">Views</p>
              </Card>
              <Card className="p-3 text-center sm:p-5">
                <Bookmark className="mx-auto h-4 w-4 text-text-muted" aria-hidden />
                <p className="mt-1 truncate text-base font-black text-navy sm:text-xl">{property.saved}</p>
                <p className="text-[10px] text-text-muted sm:text-xs">Saved</p>
              </Card>
              <Card className="p-3 text-center sm:p-5">
                <MessageSquare className="mx-auto h-4 w-4 text-text-muted" aria-hidden />
                <p className="mt-1 truncate text-base font-black text-navy sm:text-xl">{property.inquiries}</p>
                <p className="text-[10px] text-text-muted sm:text-xs">Inquiries</p>
              </Card>
            </div>

            <Card>
              <CardEyebrow>Verification Documents</CardEyebrow>
              <div className="mt-4">
                {property.documents.length === 0 && (
                  <p className="text-sm text-slate-600">The landlord did not upload any documents.</p>
                )}
                {property.documents.map((doc) => (
                  <div key={doc.id} className="mb-2 flex items-center justify-between gap-3 rounded-control bg-app-bg px-3 py-2">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-navy">{doc.fileName}</span>
                      <span className="text-xs text-text-muted">{doc.label} · {doc.format} · {doc.sizeLabel || 'Size unavailable'}</span>
                    </span>
                    {doc.fileUrl ? (
                      <a href={doc.fileUrl} download={doc.fileName} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 rounded-control bg-white px-3 py-1.5 text-xs font-bold text-navy hover:bg-slate-100">
                        <Download className="h-3.5 w-3.5" aria-hidden />
                        Download
                      </a>
                    ) : <DocumentRow label="File unavailable" />}
                  </div>
                ))}
              </div>
            </Card>

            {property.reports.length > 0 && (
              <Card>
                <div className="flex items-center gap-2">
                  <CardEyebrow>Reports &amp; Complaints</CardEyebrow>
                  <span className="rounded-full bg-danger-bg px-2 py-0.5 text-xs font-bold text-danger">
                    {property.reports.length} Reports
                  </span>
                </div>
                <ul className="mt-3 space-y-2">
                  {property.reports.map((r) => (
                    <li key={r.id} className="flex items-start gap-2 rounded-control bg-danger-bg/60 p-3">
                      <Flag className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />
                      <span className="flex-1">
                        <p className="text-sm font-bold text-danger">{r.title}</p>
                        <p className="text-xs text-text-muted">
                          By {r.reporter} · {format(new Date(r.date), 'MMM d, yyyy')}
                        </p>
                      </span>
                      <span className="text-xs font-semibold text-text-faint">{r.code}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>

          <div className="space-y-4">
            <Card>
              <CardEyebrow>Monthly Cost</CardEyebrow>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Base Rent</span>
                  <span className="font-semibold text-navy">${property.baseRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Gas</span>
                  <span className="font-semibold text-navy">${property.gasEstimate} est.</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>HOA</span>
                  <span className="font-semibold text-navy">${property.hoa}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Security Deposit</span>
                  <span className="font-semibold text-navy">${property.deposit.toLocaleString()}</span>
                </div>
                {property.militaryDiscountPct > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Military Discount</span>
                    <span className="font-semibold">{property.militaryDiscountPct}%</span>
                  </div>
                )}
                <div className="flex justify-between rounded-control bg-warning-bg p-2 font-bold text-warning">
                  <span>Est. Total</span>
                  <span>${estTotal.toLocaleString()}/mo</span>
                </div>
              </div>
            </Card>

            <Card>
              <CardEyebrow>Utility Providers</CardEyebrow>
              <div className="mt-4 space-y-3">
                {property.utilityProviders.length === 0 ? (
                  <p className="text-sm text-slate-600">No utility providers assigned.</p>
                ) : property.utilityProviders.map((provider) => (
                  <div key={provider.label} className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-semibold text-navy"><Zap className="h-4 w-4 text-gold" aria-hidden />{provider.label}</span>
                    <span className="text-right text-slate-600">{provider.name}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardEyebrow>Activity Timeline</CardEyebrow>
              <div className="mt-4">
                <PropertyActivityTimeline steps={property.activityTimeline} />
              </div>
            </Card>

            <Card>
              <PropertyActionBar propertyId={property.id} status={property.status} onRemoved={() => router.push('/properties')} />
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}