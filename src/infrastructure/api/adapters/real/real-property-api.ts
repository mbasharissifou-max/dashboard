import { http } from '../../http/http-client';
import { centsToDollars, formatDateTime, listQuery, toPaginated, type BackendPage } from './shared';
import type { PropertyApi } from '@/features/properties/api/property-api';
import type { ListQueryParams } from '../../types/pagination';
import type {
  Property,
  PropertyActivityStep,
  PropertyListItem,
  PropertyStatus,
  PropertyType,
} from '@/entities/property/model/types';

interface BackendProperty {
  id: string;
  createdAt: string;
  updatedAt: string;
  landlordId: string;
  landlord?: {
    name: string;
    email: string;
    phone: string | null;
    idVerified: boolean;
    createdAt: string;
    landlordProfile?: { companyName?: string | null } | null;
  } | null;
  code: string;
  title: string;
  description: string | null;
  propertyType: string;
  listingStatus: string;
  approvalStatus: PropertyStatus;
  address: string;
  city: string;
  state: string;
  zip: string | null;
  baseRent: number;
  deposit: number | null;
  militaryDiscountPct: number | null;
  gasEstimate: number;
  hoa: number;
  beds: number;
  baths: number | string;
  sqft: number | null;
  parking: string | null;
  laundry: string | null;
  leaseTerm: string | null;
  leaseMonths: number | null;
  availableFrom: string | null;
  petFriendly: boolean;
  furnished: boolean;
  nearestInstallation?: { name: string } | null;
  electricityProvider?: { displayName: string } | null;
  gasProvider?: { displayName: string } | null;
  waterProvider?: { displayName: string } | null;
  internetProvider?: { displayName: string } | null;
  trashProvider?: { displayName: string } | null;
  hoaProvider?: { displayName: string } | null;
  views: number;
  savedCount: number;
  inquiriesCount: number;
  images?: { url: string; sortOrder: number }[];
  amenities?: { amenity: string }[];
  documents?: { id: string; label: string; sizeLabel?: string | null; fileUrl?: string | null; originalName?: string | null; mimeType?: string | null }[];
  reports?: { id: string; code: string; title: string; createdAt: string; reporter?: { name: string } | null }[];
  activity?: { id: string; label: string; done: boolean; occurredAt?: string | null }[] | null;
}

function toType(raw: string): PropertyType {
  if (raw === 'house') return 'House';
  if (raw === 'condo') return 'Condo';
  if (raw === 'townhome') return 'Townhome';
  if (raw === 'studio') return 'Studio';
  return 'Apartment'; // apartments and studios
}

function documentFileName(fileUrl: string | null | undefined, originalName: string | null | undefined, label: string): string {
  if (originalName) return originalName;
  if (fileUrl) {
    const urlName = decodeURIComponent(fileUrl.split('?')[0].split('/').pop() ?? '');
    if (urlName && urlName.includes('.')) return urlName;
  }
  return label;
}

function documentFormat(fileName: string, mimeType?: string | null): string {
  if (mimeType) return mimeType;
  const extension = fileName.split('.').pop();
  return extension ? extension.toUpperCase() : 'Unknown format';
}

function cityState(p: BackendProperty): string {
  return [`${p.city}, ${p.state}`, p.zip].filter(Boolean).join(' ');
}

function toListItem(p: BackendProperty): PropertyListItem {
  return {
    id: p.id,
    title: p.title,
    cityState: cityState(p),
    status: p.approvalStatus,
    monthlyRent: centsToDollars(p.baseRent),
    landlordName: p.landlord?.name ?? 'Unknown landlord',
  };
}

function toProperty(p: BackendProperty): Property {
  const timeline: PropertyActivityStep[] = (p.activity ?? []).map((a) => ({
    id: a.id,
    label: a.label,
    time: a.done ? formatDateTime(a.occurredAt) || 'Done' : 'Awaiting action',
    done: a.done,
  }));

  return {
    id: p.id,
    code: p.code,
    title: p.title,
    type: toType(p.propertyType),
    status: p.approvalStatus,
    monthlyRent: centsToDollars(p.baseRent),
    moveInDate: p.availableFrom ?? p.createdAt,
    beds: p.beds,
    baths: Number(p.baths),
    sqft: p.sqft ?? 0,
    parking: p.parking ?? 'Not specified',
    laundry: p.laundry ?? 'Not specified',
    amenities: (p.amenities ?? []).map((a) => a.amenity),
    images: [...(p.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).map((i) => i.url),
    address: p.address,
    cityState: cityState(p),
    distanceFromCenter: '',
    leaseTerm: p.leaseTerm ?? 'Not specified',
    leaseMonths: p.leaseMonths,
    availableFrom: p.availableFrom ?? 'Not specified',
    deposit: centsToDollars(p.deposit),
    militaryDiscountPct: p.militaryDiscountPct ?? 0,
    listingStatus: p.listingStatus,
    nearestInstallation: p.nearestInstallation?.name ?? 'Not specified',
    petFriendly: p.petFriendly,
    furnished: p.furnished,
    utilityProviders: ([
      ['Electricity', p.electricityProvider],
      ['Gas', p.gasProvider],
      ['Water', p.waterProvider],
      ['Internet', p.internetProvider],
      ['Trash', p.trashProvider],
      ['HOA', p.hoaProvider],
    ] as [string, { displayName: string } | null | undefined][])
      .filter(([, provider]) => provider)
      .map(([label, provider]) => ({ label, name: provider!.displayName })),
    description: p.description ?? '',
    landlord: {
      name: p.landlord?.name ?? 'Unknown landlord',
      company: p.landlord?.landlordProfile?.companyName ?? '',
      verified: Boolean(p.landlord?.idVerified),
      email: p.landlord?.email ?? '',
      phone: p.landlord?.phone ?? '',
      registeredAt: p.landlord?.createdAt ?? p.createdAt,
    },
    views: p.views,
    saved: p.savedCount,
    inquiries: p.inquiriesCount,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    baseRent: centsToDollars(p.baseRent),
    gasEstimate: centsToDollars(p.gasEstimate),
    hoa: centsToDollars(p.hoa),
    documents: (p.documents ?? []).map((d) => ({
      id: d.id,
      label: d.label,
      sizeLabel: d.sizeLabel ?? '',
      fileUrl: d.fileUrl ?? undefined,
      fileName: documentFileName(d.fileUrl, d.originalName, d.label),
      format: documentFormat(documentFileName(d.fileUrl, d.originalName, d.label), d.mimeType),
    })),
    reports: (p.reports ?? []).map((r) => ({
      id: r.id,
      code: r.code,
      title: r.title,
      reporter: r.reporter?.name ?? 'Anonymous',
      date: r.createdAt,
    })),
    activityTimeline: timeline,
  };
}

export class RealPropertyApi implements PropertyApi {
  async list(params: ListQueryParams = {}) {
    const res = await http.get<BackendPage<BackendProperty>>('/admin/portal/properties', { query: listQuery(params) });
    return toPaginated(res, toListItem);
  }

  private async fetchOne(id: string) {
    return toProperty(await http.get<BackendProperty>(`/admin/portal/properties/${id}`));
  }

  getById(id: string) {
    return this.fetchOne(id);
  }

  async approve(id: string) {
    await http.patch(`/admin/properties/${id}/approve`);
    return this.fetchOne(id);
  }

  async reject(id: string, reason?: string) {
    await http.patch(`/admin/properties/${id}/reject`, { reason: reason?.trim() || 'Rejected by admin.' });
    return this.fetchOne(id);
  }

  async suspendLandlord(id: string) {
    const property = await http.get<BackendProperty>(`/admin/properties/${id}`);
    await http.patch(`/admin/users/${property.landlordId}/suspend`);
    return this.fetchOne(id);
  }

  async remove(id: string) {
    await http.delete(`/admin/properties/${id}`);
  }
}

