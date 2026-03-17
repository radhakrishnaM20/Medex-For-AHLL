export interface ContactInfo {
  email: string
  phoneNumber: number
  address: string
}

export interface ReferralInfo {
  clientId: string
  referralId: string
  referralType: string
  referralName: string
  referralTypeId: string
  contactInfo: ContactInfo
}

export const defaultReferralInfo: ReferralInfo = {
  clientId: "",
  referralId: "",
  referralType: "",
  referralName: "",
  referralTypeId: "",
  contactInfo: {
    email: "",
    phoneNumber: 0,
    address: ""
  }
}