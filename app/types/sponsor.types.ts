// src/components/sponsor/sponsor.types.ts

export interface SponsorFormData {
  sponsorId?: string;
  sponsorDisplayId?: string;
  sponsorName: string;
  insuranceCompanyId?: string;
  insuranceCompany: string;
  hasInsurance?: boolean;
  networkType: string;
  planName: string;
  planId: string;
  planDisplayId: string;
  planLimit: string;
  availableLimit: string;
  visitCopay: string;
  memberId: string;
  policyNumber: string;
  policyId: string;
  priorAuthNo: string;
  relationship: string;
  
}

export const defaultSponsorData: SponsorFormData = {
  sponsorId: "",
  sponsorDisplayId: "",
  sponsorName: "",
  insuranceCompanyId: "",
  insuranceCompany: "",
  hasInsurance: false,
  networkType: "",
  planName: "",
  planId: "",
  planDisplayId: "",
  planLimit: "",
  availableLimit: "",
  visitCopay: "",
  memberId: "",
  policyNumber: "",
  policyId: "",
  priorAuthNo: "",
  relationship: "",
  
};
