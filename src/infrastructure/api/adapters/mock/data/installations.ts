import type { Installation } from '@/entities/installation/model/types';

function resources(prefix: string, count: number) {
  return Array.from({ length: count }, (_, i) => ({ id: `${prefix}-${i + 1}`, label: `Resources Item ${i + 1}` }));
}
function briefings(prefix: string, count: number) {
  return Array.from({ length: count }, (_, i) => ({ id: `${prefix}-${i + 1}`, label: `Housing Briefings Item ${i + 1}` }));
}

export const mockInstallations: Installation[] = [
  {
    id: 'inst_camp_pendleton',
    name: 'Camp Pendleton',
    city: 'Oceanside, CA',
    branch: 'Marine Corps',
    resourceCount: 12,
    briefingCount: 5,
    resources: resources('cp-res', 3),
    housingBriefings: briefings('cp-brief', 3),
  },
  {
    id: 'inst_naval_base_sd',
    name: 'Naval Base San Diego',
    city: 'San Diego, CA',
    branch: 'Navy',
    resourceCount: 18,
    briefingCount: 8,
    resources: resources('nb-res', 3),
    housingBriefings: briefings('nb-brief', 3),
  },
  {
    id: 'inst_miramar',
    name: 'Miramar Air Station',
    city: 'San Diego, CA',
    branch: 'Marine Corps / Navy',
    resourceCount: 9,
    briefingCount: 3,
    resources: resources('mr-res', 3),
    housingBriefings: briefings('mr-brief', 3),
  },
];
