import { CustomerInfo } from "./customer.types";
import { ReferralInfo } from "./referral.types";
import { DiscountConfig } from "./discount.types";
import { EmployerInfo } from "./employer.types";
import { AgreementInfo } from "./agreement.types";
import { InvoiceInfo } from "./invoice.types";
import { PREFERENCE_TYPES } from "../../constants";
import skuservice from "../../services/sku.service";

export interface OrderSchema {
  orderId: string | null;
  orderDisplayId: string;
  orderBillId: string | null;
  clientId: string;
  status: string;

  customerInfo: CustomerInfo;
  facilityInfo: FacilityInfo;
  referralInfo: ReferralInfo;
  discountInfo: DiscountConfig;
  employerInfo: EmployerInfo;
  rateCardInfo: RateCardInfo;
  agreementInfo: AgreementInfo;

  changelog: any[];
  lineItems: any[];
  deletedLineItems: any[];

  totalAmount: number;
  dueAmount: number;
  employerToPay: number;
  customerToPay: number;
  amountPaid: number;

  openInfo: openInfo;
  closedInfo: closedInfo;
  cancelInfo: CancelInfo;

  refundInfo: RefundInfo;

  visitId: string;
  genericDocumentsUpload: any[];

  RefundPatientDepositAmount: RefundPatientDepositAmount;

  payments: any[];

  prescribedInfo: any;

  supportedDocuments: any[];

  orderType: string;
  medexorderId: string;
  checkoutId: string;

  rejectInfo: RejectInfo;

  sponsorInfo: SponsorInfo;

  customPriceRemarks: string;
  refundableAmount: number;

  valueTransferInfo: ValueTransferInfo;

  visitDisplayId: string | null;

  invoiceInfo: InvoiceInfo;

  totalAfterDiscount: number;
  valueTransferRefundedAmount: number;
  valueTransferedOrderCount: number;

  invoiceBlobUrl: string;

  valueTransferredOrderId: string | null;

  remarks: string;

  taxAfterDiscount: number;
  orderCancellationDays: number;

  depositId: string | null;
  orderCategory: string | null;
  billDateInfo: {
    billCreatedAt: number | null;
    billCreatedBy: string | null;
  };
  postBillDiscount: DiscountConfig;
}

export interface FacilityInfo {
  facilityId: string;
  facilityName: string;
}
export interface SponsorInfo {
  sponsorName: string;
  sponsorAmount: number;
  emiDocuments: any[];
  instructions: string;
}
export interface RejectInfo {
  rejectedAt: number;
  rejectedBy: string;
  rejectedReason: string;
  description: string;
}
export interface RefundPatientDepositAmount {
  refundPatientDepositAmount: number;
  refundedAt: number;
  refundIssuedBy: string;
}
export interface RefundInfo {
  accountName: string;
  accountNo: string;
  ifsc: string;
  bankName: string;
  documents: any[];
}

export interface CancelInfo {
  cancelledAt: number;
  cancelledBy: string;
  cancelReason: string;
  description: string;
}
export interface RateCardInfo {
  rateCardId: string;
  rateCardName: string;
}
export interface closedInfo {
  closedAt: number;
  closedBy: string;
  description?: string;
}
export interface openInfo {
  openedAt: number;
  openedBy: string;
  description?: string;
}
export interface ValueTransferInfo {
  lineItems: any[];
  rejectInfo: RejectInfo;
}

// for example to call below function in another component, you can do like this
//setOrderData(prev =>
//   updateOrderField(prev, "status", "CLOSED")
//  updateOrderField(prev, "lineItems.1.price", 250)
//  updateOrderField(prev, "customerInfo.phone", "9999999999")
// );

export const updateOrderField = (order: any, path: string, value: any) => {
  const keys = path.split(".");
  const updatedOrder = { ...order };

  let current: any = updatedOrder;

  keys.forEach((key, index) => {
    const isLast = index === keys.length - 1;
    const nextKey = keys[index + 1];

    // detect array index
    const isArrayIndex = !isNaN(Number(key));

    if (isLast) {
      if (isArrayIndex) {
        current[Number(key)] = value;
      } else {
        current[key] = value;
      }
    } else {
      if (isArrayIndex) {
        current[Number(key)] = Array.isArray(current[Number(key)])
          ? [...current[Number(key)]]
          : { ...current[Number(key)] };
        current = current[Number(key)];
      } else {
        current[key] = Array.isArray(current[key])
          ? [...current[key]]
          : { ...current[key] };

        current = current[key];
      }
    }
  });

  return updatedOrder;
};

export interface OrderState {
  apiSchemaData: any;
  tableItemData: any[];
  selectedAgreement: any;
  discountInfo: any;
  mappedItems: any[];
  consultationData: any;
  approvals: any[];
}

export type OrderAction =
  | { type: "SET_ORDER_DATA"; payload: Partial<OrderState> }
  | { type: "ADD_ITEM"; payload: any }
  | { type: "UPDATE_ITEM"; payload: { index: number; data: any } }
  | { type: "REMOVE_ITEM"; payload: { itemId: string; rateCardId: string } }
  | { type: "APPLY_DISCOUNT"; payload: any }
  | { type: "RESET_DISCOUNT" }
  | { type: "SYNC_MAPPED_ITEMS"; payload: any[] }
  | { type: "SET_APPROVALS"; payload: any[] };

export const getRegistrationFeeItem = async (getScopes: any) => {
  if (!getScopes?.length) return null;
  // debugger;
  const scope = getScopes.find(
    (s: any) => s?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE,
  );

  const skuDisplayId = scope?.preferenceInfo?.skuDisplayId;

  if (!skuDisplayId) return null;
  // debugger;
  const objSku = await skuservice.getRegistrationFeeInfo(skuDisplayId);
  // debugger;
  return objSku;
};
