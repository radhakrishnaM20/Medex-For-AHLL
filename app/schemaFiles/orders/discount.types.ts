export interface DiscountInfo {
  discountType: string
  discountValue: number
}

export interface DiscountConfig {
  discountInfo: DiscountInfo
  discountStatus: string
  isApprovalRequired: boolean
  isDocumentsRequired: boolean
  planId: string
  planName: string
  planCategory: string
  discountRules?: any[]
}

export const defaultDiscountConfig: DiscountConfig = {
  discountInfo: {
    discountType: "",
    discountValue: 0
  },
  discountStatus: "",
  isApprovalRequired: false,
  isDocumentsRequired: false,
  planId: "",
  planName: "",
  planCategory: "",
  discountRules: []
}