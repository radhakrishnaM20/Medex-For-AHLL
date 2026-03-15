export interface AgreementInfo {
  agreementId: string
  agreementName: string
  sponsorshipPercent: string
  effectiveFrom: string
  effectiveTo: string
  isActive: string
  supportingDocuments: any[]
  instructionsForBilling: any[]
}

export const defaultAgreementInfo: AgreementInfo = {
  agreementId: "",
  agreementName: "",
  sponsorshipPercent: "",
  effectiveFrom: "",
  effectiveTo: "",
  isActive: "",
  supportingDocuments: [],
  instructionsForBilling: []
}