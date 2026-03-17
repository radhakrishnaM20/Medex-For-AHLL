export interface CustomerInfo {
  medexUID: string
  appUserId: string
  appUserDisplayId: string
  fullName: string
  dobInEpoch: number
  gender: string
  email: string
  phone: string
  address: string
  reg_Date: string
}

export const defaultCustomerInfo: CustomerInfo = {
  medexUID: "",
  appUserId: "",
  appUserDisplayId: "",
  fullName: "",
  dobInEpoch: 0,
  gender: "",
  email: "",
  phone: "",
  address: "",
  reg_Date: ""
}