import { TransactionSource } from "../models/MedexOrder";

export interface SelectMenuOption {
  value: string;
  title: string;
}

export type AddCustomerProps = {
  phoneNumber: string;
  showUserModal: boolean;
  mode?: string;
  customerInfo?: any;
  dispatchFn?: any;
  setIsModalOpen?: any;
  setShowUserModal: any;
  messageApi?: any;
};

export type pharmacyFormProps = {
  salutation: string;
  gender: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  location: string;
  pincode: string;
  area: string;
  city: string;
  state: string;
  country: string;
};

export type DataTableProps = {
  activeTab: string
}

export type SampleDataType = {
    key: string,
    customer: string,
    mobileNumber: string,
    date: string,
    items: number,
    orderDisplayId: string,
    payment: string,
    changelog: any,
    total: string,
}

export type GetPharmacyOrdersPayload = {
  limit?: number;
  skip?: number;
  search?: string;
  orderType?: string | string[];
  dates?: any;
  orderId?: string;
  authToken?: string;
  billType?: string;
}

type FacilityInfo = {
  facilityId: string;
  facilityName: string;
  regionId: string;
  facilityDisplayId: string;
  facilityCode: string;
};

type LineItemInfo = {

};

type CustomerInfo = {
  customerId: string;
  name: string;
  phoneNumber: string;
  userInfo: any;
};

export type PharmacyOrdersObject = {
  clientId: string;
  facilityInfo: FacilityInfo;
  transactionSource: TransactionSource;
  orderRefId: string;
  lineItems: LineItemInfo[];
  successCallback: string;
  failureCallback: string;
  webhookUrl: string;
  customerInfo: any;
  checkoutAmount: number;
  checkoutStatus: string;
  isAllowPartialPayment: true | false;
  totalDiscountAmount: number;
  totalGSTAmount: number;
}