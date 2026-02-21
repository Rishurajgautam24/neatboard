export interface AllowedDomain {
  id: string;
  domain: string;
  label: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DomainCheckResult {
  isAllowed: boolean;
  domain: string | null;
}
