export interface InstallationResourceItem {
  id: string;
  label: string;
}

export interface Installation {
  id: string;
  name: string;
  city: string;
  branch: string;
  resourceCount: number;
  briefingCount: number;
  resources: InstallationResourceItem[];
  housingBriefings: InstallationResourceItem[];
}
