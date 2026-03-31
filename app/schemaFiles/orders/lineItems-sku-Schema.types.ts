// Line Item (FINAL SHAPE)
interface chargeHeadInfo {
  chargeHeadId: string;
  chargeHeadName: string;
}
interface targetFacilityInfo {
  facilityId: string;
  facilityName: string;
}
interface group {
  groupId: string;
  groupName: string;
}
interface subGroup {
  subGroupId: string;
  subGroupName: string;
  sacNumber: string;
}
interface careProviderInfo {
  careProviderId: string;
  careProviderName: string;
  careProviderDisplayId: string;
  specialityInfo: {
    specialityId: string;
    specialityName: string;
  };
  visitType: string;
}

export interface ILineItem {
  rateCardInfo: {
    rateCardId: string;
    rateCardName: string;
  };
  itemId: string;
  itemName: string;

  itemCode?: string;
  itemDisplayId?: string;
  isIncrementAllowed?: boolean;
  isDecrementAllowed?: boolean;
  itemDescription: string;
  itemType: string;
  serviceType?: string;

  chargeHeadInfo?: chargeHeadInfo;
  sampleTypeInfo?: any;
  departmentInfo?: any;
  requiredFilms?: number;
  suggestedScmItems: any[];
  isHomeCollectionApplicable?: boolean;
  isConsentRequired?: boolean;
  isCombinedTest?: boolean;
  careProviderInfo?: careProviderInfo;
  status: string;
  cancelRequestRaised?: boolean;
  parameters: any[];
  attachments: any[];
  inclusions: any[];
  unitPrice: number;
  price: number;
  quantity: number;
  group: group;
  subGroup: subGroup;
  taxGroupInfo?: any;
  priceAfterDiscount: number;
  discountInfo:any;
  targetFacilityInfo?: targetFacilityInfo;
  remarks:string;
  isCancelledAfterPostBill?: boolean;
  taxAmount: number;
  taxAfterDiscount: number;
  sponsorshipAmount: number;
  baseUnitPrice: number;
  discountAmount: number;
  sponsorshipInfo: any;
  minimumUnitPrice?: number;
  netValue: number;
  totalAfterDiscount: number;
  customerAmount: number;
  taxAmounts: [];
  taxGroup:any;
  discountInRupees: number;
  serviceWiseAmount: number;
  sponsorTaxAmount: number;
  isZenApplicable?: boolean;
  packageCategory?: string;
}
//  SKU
export interface ISku {
  skuId: string;
  skuName: string;
  skuDescription: string;
  skuCode?: string;
  skuDisplayId?: string;
  skuType: string;
  isDecrementAllowed: boolean;
  isIncrementAllowed: boolean;
  itemDescription: string;
  isDiscountApplicable?: boolean;
  isHomeCollectionApplicable?: boolean;
  skuPrice: number;
  skuQuantity: number;
  isConsentRequired?: boolean;
  isCombinedTest?: boolean;
  canAutoShareResults: boolean;
  applicableFor: string;
  skuGroup: group;
  skuSubGroup: subGroup;
  chargeHeadInfo?: chargeHeadInfo;
  departmentInfo?: any;
  sampleTypeInfo?: any;
  taxGroup?: any;
  parameters?: any[];
  attachments?: any[];
  inclusions?: any[];
  packageCategory?: string;
  isZenApplicable?: boolean;
}
