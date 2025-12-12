export class MedexOrderType {
  static DEPOSITS = "deposits"; // Items from SKU - Overall Bill Amount
  static CUSTOM = "custom"; // Items and Price defined by the user at the time of billing
  static RETAIL = "retail"; // Items and Price Based on Rate Card
  static CORPORATE_AGREEMENT = "corporate_agreement";
  static LEADS = "create_lead"; // Items and Price Based on Agreement with Coorporate
  static ADD_DEPOSIT = "add_deposit"
  static DEPOSITS_SERVICE = "deposits service";
  static DEPOSIT_PATIENT_HISTORY = "deposit patient history";
  static CANCELLED_REFUNDED = "Cancelled/Refunded";
  static DEPOSIT_ADJUSTED = "Deposit Adjusted";
  static PHARMACY = 'pharmacy';
  static PHARMACY_RETAIL = 'Pharmacy Retail';
  static PHARMACY_CORPORATE = 'Pharmacy Corporate';
  static PHARMACY_SELF_CREDIT = 'Pharmacy Self Credit';
}
export class MedexUserAccess {
  static DEATH_UPDATE = "death_update"
}

export class TabNames {
  static ORDERS = "Order Cancellation";
  static DEPOSITS = "Deposits";
  static CUSTOMORDERS = "Custom Orders";
  static EMI = "EMI";
  static PENDINGDISCOUNTORDERS = "Pending Discount Orders";
  static PENDINGPOSTBILLDISOCUNT = "Pending PostBill Discount Orders"
  static VALUETRANSFER = "Value Transfer Orders"
  static RATECARD_APPROVAL = "RateCard Approvals"
  static PHARMACY = "Pharmacy Pending Return Orders";
  static PHARMACY_DISCOUNT = "Pharmacy Pending Discount Orders"
}

export class MedexGenderType {
  static MALE = 'male';
  static FEMALE = 'female';
  static ALL = 'all'
}

export class OrderStatistics {
  static FACITITY_MANAGER_STATISTICS = "Facility Manager Statistics";
  static FDE_STATISTICS = "FDE Statistics"
}

export const ExportRateCardTemplateFields = [
  "skuId",
  "skuName",
  "skuCode",
  "skuType",
  // "skuQuantity",
  "skuEffectiveFrom",
  "skuEffectiveTo",
  "skuPrice",
  "discountPercent",
  "isDeleted"
]

export const ExportModifiedRateCardTemplateFields = [
  "skuId",
  "skuName",
  "skuCode",
  "skuType",
  "skuGroupName",
  "skuSubGroupName",
  // "skuQuantity",
  "skuEffectiveFrom",
  "previous_skuEffectiveFrom",
  "skuEffectiveTo",
  "previous_skuEffectiveTo",
  "skuPrice",
  "previous_skuPrice",
  "discountPercent",
  "previous_discountPercent",
  "isDeleted",
  "previous_isActive",
]

export const ExportBillChargeTemplateFields = [
  "appId",
  "appUserDisplayId",
  "appUserId",
  //  "Patient Name",
  //  "posted Date",
  //  "Item Description",
  //  "ITEM AMOUNT W/O TAXES	",
  //  "DISCOUNT AMOUNT	",
  // "discountPercent",
  // "isDeleted"
]
export class USER_REGISTRARION {
  static USER_REGISTRATION_FEE = "USER_REGISTRATION_FEE"
}
export class MedexOrderStatus {
  static NEW: string = 'New Visit';
  static OPEN: string = "open";
  static CLOSED: string = "closed";
  static SELFCREDIT: string = 'Self_Credit';
  static PARTIALLY_CANCELLED: string = "partially_cancelled";
  static CANCELLED: string = "cancelled";
  static HIDDEN: boolean = false;
  static PENDING: string = "pending";
  static CANCELLATION_IN_PROGRESS: string = "Cancellation_In_Progress";
  static CUSTOM_APPROVAL_IN_PROGRESS: string = "custom_approval_in_progress";
  static EMI_APPROVAL_IN_PROGRESS: string = "emi_approval_in_progress";
  static REJECTED: string = "rejected";
  static CANCEL_REQUEST_REJECTED: string = "Cancellation_Request_Rejected";
  static VALUE_TRANSFER_APPROVAL_PENDING: string = "Value_Transfer_In_Progress";
  static DISCOUNT_PENDING: string = "Discount_In_Progress";
  static DEPOSITED: string = 'Deposited';
  static CONVERTED: string = 'Converted';
  static CANCELLED_WITH_VALUE_TRANSFER: string = "Cancelled_With_ValueTransfer";
  static PARTIALLY_CONVERTED: string = 'Partially_Converted';
  static POSTBILL_DISCOUNT: string = "Post Bill Discount";
}
export class MedexDiagnosisStatus {
  static PATIENT_ARRIVED = "Patient Arrived";
  static CONDUCTION_COMPLETED = "Conduction completed";
  static SCHEDULED_FOR_TRANSCRIPTIONIST = "Scheduled for transcriptionist";
  static REPORT_IN_PROGRESS = "Report in Progress";
  static REPORT_COMPLETED = "Report Completed";
  static VALIDATED = "Validated";
  static COMPLETE = "Complete";
  static COMPLETED = "Completed";
  static IN_PROGRESS = "in_progress";
  static CANCELLED = "cancelled";
}

export class ApprovalType {
  static ORDERS_APPROVAL = 'orders_approval';
  static CORPORATE_APPROVAL = 'corporate_approval';
  static EMI_APPROVAL = 'emi_approval';
  static DISCOUNT_APPROVAL = 'discount_approval';
  static DEPOSIT_APPROVAL = 'deposit_approval';
  static CUSTOM_APPROVAL = 'custom_approval';
  static DISCRETIONARY_DISCOUNT = 'discretionary_approval';
  static VALUE_TRANSFER = 'value_transfer';
  static POSTBILL_DISCOUNT = 'postBill_approval';
  static RATECARD_APPROVAL = 'ratecard_approval';
  static PHARMACY_APPROVAL = 'pharmacy_approval';
  static PHARMACY_REFUND_APPROVAL ='pharmacy_refund_approval';
  static PHARMACY_NON_REFUND_APPROVAL ='pharmacy_non_refund_approval';
  static PHARMACY_CANCELLATION_APPROVAL ='pharmacy_cancellation_approval';
  static PHARMACY_ZERO_REFUND_APPROVAL='pharmacy_zero_refund_approval'
  static PHARMACY_DISCOUNT_APPROVAL = 'pharmacy_discount_approval';
  static PHARMACY_DISCRETIONARY_APPROVAL = 'pharmacy_discretionary_approval';
}

export class ApprovalStatus {
  static APPROVED = "Approved";
  static REJECTED = "Rejected";
  static PENDING = "Pending";

}

export class CreditNoteStatus {
  static DEFAULT = "default";
  static CORPORATE_WITH_ZERO_REFUND = "corporate_with_zero_refund";
  static PARTIALLY_REFUND = "partially refunded";
  static REFUNDED = "refunded";
  static INITIATED = "initiated";
  static CANCEL_WITHOUT_REFUND = "cancel_without_refund"

}

export class MedexOrdertransactionType {
  static PHONEPE = 'Phone Pe';
  static GPAY = 'G Pay';
  static CASH = 'Cash';
  static RAZORPAY = 'Razorpay';
  static PINELABS = 'PineLabs';
  static LOYALTYPOINTS = 'apollo_loyalty_points';
  static NETBANKING = 'Net Banking';
  static UPI = 'UPI';
  static EMI = 'EMI';
  static DEPOSIT = 'Deposit';
  static CREDITCARD = 'Credit Card';
  static DEBITCARD = 'Debit Card';
  static REFUND = 'Refund';
  static NEFT = 'NEFT';
  static DEPOSITDEBIT = 'Deposit Debit';
  static CARD = 'Card';
  static WALLET = 'Wallet';
  static DEPOSITSERVICE = 'Deposit Service';
  static BILL_CREDIT = 'Bill Credit';
  static DEPOSIT_CREDIT = 'Deposit Credit';
  static SELF_REFUND = 'Self Refund';
  static EARLY_FIN = 'Early Finance';
  static MEDEX_WALLET = 'Medex Wallet';
  static PAYTM = 'Paytm';
  static UPIPAYMENT = 'UPI Payment';
  static PATIENTFINANCE = 'Patient Finance';
  static BAJAJFINANCE = 'Bajaj Finance';
  static EARLYFINANCE = 'Early Finance';
}

// payment mode → color mapping
export const paymentModeColors: Record<string, string> = {
  [MedexOrdertransactionType.CASH]: "#52C41A",           // green
  [MedexOrdertransactionType.CREDITCARD]: "#1677FF",     // blue
  [MedexOrdertransactionType.DEBITCARD]: "#FAAD14",      // yellow
  [MedexOrdertransactionType.PAYTM]: "#722ED1",          // purple
  [MedexOrdertransactionType.PHONEPE]: "#13C2C2",        // cyan
  [MedexOrdertransactionType.GPAY]: "#FA8C16",           // orange
  [MedexOrdertransactionType.PATIENTFINANCE]: "#FF4D4F", // red
  [MedexOrdertransactionType.UPI]: "#1890FF",
  [MedexOrdertransactionType.UPIPAYMENT]: "#722ED1",
  [MedexOrdertransactionType.MEDEX_WALLET]: "#7CB305",   // greenish
  [MedexOrdertransactionType.RAZORPAY]: "#13C2C2",
  [MedexOrdertransactionType.PINELABS]: "#FA8C16",
  [MedexOrdertransactionType.LOYALTYPOINTS]: "#722ED1",
  [MedexOrdertransactionType.NETBANKING]: "#1677FF",
  [MedexOrdertransactionType.EMI]: "#FAAD14",
  [MedexOrdertransactionType.DEPOSIT]: "#52C41A",
  [MedexOrdertransactionType.DEPOSITSERVICE]: "#13C2C2",
  [MedexOrdertransactionType.BILL_CREDIT]: "#722ED1",
  [MedexOrdertransactionType.DEPOSIT_CREDIT]: "#2F54EB",
  [MedexOrdertransactionType.SELF_REFUND]: "#FF4D4F",
  [MedexOrdertransactionType.REFUND]: "#FF4D4F",
  [MedexOrdertransactionType.NEFT]: "#1890FF",
  [MedexOrdertransactionType.DEPOSITDEBIT]: "#FAAD14",
  [MedexOrdertransactionType.CARD]: "#1677FF",
  [MedexOrdertransactionType.WALLET]: "#13C2C2",
  [MedexOrdertransactionType.EARLY_FIN]: "#FA8C16",
  [MedexOrdertransactionType.BAJAJFINANCE]: "#722ED1",
  [MedexOrdertransactionType.EARLYFINANCE]: "#FA8C16",
};


export class MedexRegistrationStatus {
  static COLLECTED = 'COLLECTED';
  static NOT_REQUIRED = 'NOT_REQUIRED';
  static PENDING_PAYMENT = 'PENDING_PAYMENT'
}

export class MedexFulfillmentStatus {
  static CREATED = "created";
  static INPROGRESS = "in_progress";
  static FULFILLED = "fulfilled";
  static CANCELLED = "cancelled";
  static NOTFULFILLED = "not_fulfilled";

}

export enum LineItemStatus {
  CREATED = "created",
  CANCEL_REQUESTED = "cancel_requested",
  CANCELLED = "cancelled",
  FULFILLED = "fulfilled",
}

export enum RefundMode {
  CASH = 'cash',
  WALLET = 'wallet',
  BANK_TRANSFER = 'bank_transfer',
  UPI = "upi"
}

export class DepositStatus {
  static NEW = "New";
  static DEPOSITED = "Deposited";
  static CONVERTED = "Converted";
  static CANCELLED = "Cancelled";
  static CANCELLATION_IN_PROGRESS = "Cancellation_In_Progress";
  static CLOSED = "Closed";
  static PARTIALLY_CONVERTED = 'Partially_Converted';

}

export class DISCOUNT_TYPES {
  static SERVICE_WISE = "SERVICE_WISE";
  static DISCOUNT_PLANS = "DISCOUNT_PLANS";
  static DISCRETIONARY = "DISCRETIONARY_DISCOUNT"
}

export class DiscountType {
  static PERCENTAGE = "PERCENTAGE";
  static RUPEE = "RUPEE";
}

export class DiscountApplyingAs {
  static Promotional = "PROMOTIONAL_DISCOUNT";
  static Referral = "REFERAL_DISCOUNT";
  static Employee = "EMPLOYEE_DISCOUNT";
  static EmployeeDependent = "EMPLOYEE_DEPENDANT_DISCOUNT";
  static DiscretionaryDiscount = 'DISCRETIONARY_DISCOUNT'
  static ServiceWise_Discount = "SERVICE_WISE";
}

export class DISCOUNT_APPLICABLE_TYPE {
  static CHARGEHEAD = "CHARGEHEAD";
  static SKU_GROUP = "SKU_GROUP";
  static SKU_SUB_GROUP = "SKU_SUB_GROUP";
  static SKU = "SKU";
  static PHARMACY = "PHARMACY";
}

export class ValueTransferItemStatus {
  static VALUE_TRANSFER_REQUESTED = "VALUE_TRANSFER_REQUESTED";
  static VALUE_TRANSFERRED = "VALUE_TRANSFERRED";
  static VALUE_TRANSFER_REJECTED = 'VALUE_TRANSFER_REJECTED'
}

export class DiscountStatus {
  static pending = "Discount_Pending";
  static approved = "Approved";
  static canProceed = "Can_Proceed";
  static rejected = "Discount_Rejected";
}

export class ConsultationVisitType {
  static NewVisit = "newVisit";
  static ReviewVisit = "reviewVisit";
}
export class ahllServiceTypes {
  static AHLL_LAB_TEST_SAMPLE_COLLECTION = 'AHLL_LAB_TEST_SAMPLE_COLLECTION'; // Machine Done
  static AHLL_OP_GP_CONSULTATION = 'AHLL_OP_GP_CONSULTATION'; // Machine Done
  static AHLL_MER_CONSULTATION = 'AHLL_MER_CONSULTATION';
  static AHLL_RADIOLOGY_CONSULTATION = 'AHLL_RADIOLOGY_CONSULTATION'; // Machine Done
  static AHLL_CARDIOLOGY_CONSULTATION = 'AHLL_CARDIOLOGY_CONSULTATION'; // Machine Done
  static AHLL_OP_DENTAL_CONSULTATION = 'AHLL_OP_DENTAL_CONSULTATION'; // Machine Done
  static AHLL_OP_SUGAR_CONSULTATION = 'AHLL_OP_SUGAR_CONSULTATION';
  static AHLL_MER = 'AHLL_MER';
  static AHLL_PROCEDURE = 'PROCEDURE'
}

export function medexFulfillmentDisplayName(type: MedexFulfillmentStatus) {
  switch (type) {
    case MedexFulfillmentStatus.CREATED:
      return "Created";
    case MedexFulfillmentStatus.INPROGRESS:
      return "In Progress";
    case MedexFulfillmentStatus.CANCELLED:
      return "Cancelled";
    case MedexFulfillmentStatus.FULFILLED:
      return "Fulfilled"
    case MedexFulfillmentStatus.NOTFULFILLED:
      return "Not Fulfilled"
  }
}

export function medexOrderTypeDisplayName(type: MedexOrderType) {
  switch (type) {
    case MedexOrderType.DEPOSITS:
      return "Deposit Service";
    case MedexOrderType.CUSTOM:
      return "Custom";
    case MedexOrderType.RETAIL:
      return "Retail Billing";
    case MedexOrderType.CORPORATE_AGREEMENT:
      return "Sponsored Billing";
    case MedexOrderType.LEADS:
      return "Create lead";
    case MedexOrderType.ADD_DEPOSIT:
      return "Add Deposit"
  }
}

export function medexOrderStatusDisplayName(status: MedexOrderStatus) {
  switch (status) {
    case "success":
      return "Success";
    case MedexOrderStatus.NEW:
      return "New Visit";
    case MedexOrderStatus.OPEN:
      return "Open";
    case MedexOrderStatus.CLOSED:
      return "Closed";
    case MedexOrderStatus.PARTIALLY_CANCELLED:
      return "Partially Cancelled";
    case MedexOrderStatus.CANCELLED:
      return "Cancelled";
    case MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER:
      return "Cancelled_With_ValueTransfer";
    case MedexOrderStatus.HIDDEN:
      return "Hidden";
    case MedexOrderStatus.PENDING:
      return "Pending";
    case MedexOrderStatus.CANCELLATION_IN_PROGRESS:
      return "Cancellation In Progress";
    case MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS:
      return "Pending Approval";
    case MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS:
      return "EMI Approval In Progress";
    case MedexOrderStatus.REJECTED:
      return "Rejected";
    case MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING:
      return "Value Transfer In Progress";
    case MedexOrderStatus.DISCOUNT_PENDING:
      return "Discount In Progress";
    case MedexOrderStatus.DEPOSITED:
      return "Deposited";
    case MedexOrderStatus.CONVERTED:
      return "Partially Converted";
    case MedexOrderStatus.PARTIALLY_CONVERTED:
      return "Partially Converted";
    case MedexOrderStatus.NEW:
      return "New";
  }
}
export function medexRadiologyStatus(status: string) {
  switch (status) {
    case "isRadiologyPatientArrivedEnable":
      return "patient_arrived";
    case "isRadiologyReportDraftedEnable":
      return "report_drafted";
    case "isRadiologyAssignToDoctorEnable":
      return "assigned_to_doctor";
    case "isRadiologyAmendmentEnable":
      return "report_reverted_for_amendment";
    case "isRadiologyAddendumEnable":
      return "report_reverted_for_addendum";
    case "isRadiologySignOffEnable":
      return "report_signed_off";

  }
}

export function medexCardiologyStatus(status: string) {
  switch (status) {
    case "isCardiologyPatientArrivedEnable":
      return "patient_arrived";
    case "isCardiologyReportDraftedEnable":
      return "report_drafted";
    case "isCardiologyAssignToDoctorEnable":
      return "assigned_to_doctor";
    case "isCardiologyAmendmentEnable":
      return "report_reverted_for_amendment";
    case "isCardiologyAddendumEnable":
      return "report_reverted_for_addendum";
    case "isCardiologySignOffEnable":
      return "report_signed_off";

  }
}


export function medexDiagnosisStatusDisplayName(status: MedexOrderStatus) {
  switch (status) {
    case MedexDiagnosisStatus.PATIENT_ARRIVED:
      return "Patient Arrived";
    case MedexDiagnosisStatus.SCHEDULED_FOR_TRANSCRIPTIONIST:
      return "Scheduled for transcriptionist";
    case MedexDiagnosisStatus.CONDUCTION_COMPLETED:
      return "Conduction Completed";
    case MedexDiagnosisStatus.REPORT_IN_PROGRESS:
      return "Report In Progress";
    case MedexDiagnosisStatus.REPORT_COMPLETED:
      return "Report Completed";
    case MedexDiagnosisStatus.COMPLETE:
      return "Complete";
    case MedexDiagnosisStatus.COMPLETED:
      return "Completed";
    case MedexDiagnosisStatus.IN_PROGRESS:
      return "In Progress";
    case MedexDiagnosisStatus.VALIDATED:
      return "Validate";
    case MedexDiagnosisStatus.CANCELLED:
      return "Cancelled";

  }
}
export class patientActionButtonTypes {
  static edit = "isEditPatientEnable";
  static deactivate = "isDeactivatePatientEnable";
  static add_member = "isAddFamilyMemberEnable";
  static tag_family = "isTagFamilyMemberEnable";
  static customer_feedback = "isCustomerFeedbackEnable";
}

export class OrderType {
  static CUSTOM = 'custom'; // Items and Price defined by the user at the time of billing
  static PHARMACY = 'pharmacy';
  static RETAIL = 'retail'; // Items and Price Based on Rate Card
  static CORPORATE_AGREEMENT = "corporate_agreement"; // Items and Price Based on Agreement with Coorporate
}

export class CreditedTo {
  static CUSTOMER = 'customer';
  static EMPLOYER = 'employer'
}

export class CreditFor {
  static POSTBILL = 'post_bill';
  static CANCEL = 'cancel';
  static VALUETRANSFER = 'value_transfer'
}


export function patientActionButtonTitles(type: patientActionButtonTypes) {
  switch (type) {
    case "isEditPatientEnable":
      return "Edit";
    case "isDeactivatePatientEnable":
      return "DeActivate";
    case "isAddFamilyMemberEnable":
      return "Add Member";
    case "tag_family":
      return "Tag Family";
    case "":
      return "Create lead";
  }
}
export class TransactionSource {
  static ORDERS = "Orders";
  static DEPOSIT = "Deposit";
  static PATIENT_DEPOSIT = "Patient_Deposit";
  static PATIENT_WALLET = "Patient_Wallet";
  static PHARMACY = "Pharmacy";
}

export class RadiologyStatus {
  static PENDING = 'pending';
  static PATIENT_ARRIVED = 'patient_arrived';
  static REPORT_DRAFTED = 'report_drafted';
  static ASSIGNED_TO_DOCTOR = 'assigned_to_doctor';
  static REPORT_REVERTED_FOR_AMENDMENT = 'report_reverted_for_amendment';
  static REPORT_REVERTED_FOR_ADDENDUM = 'report_reverted_for_addendum';
  static REPORT_SIGNED_OFF = 'report_signed_off';
  static REPORT_REJECTED = 'report_rejected';
  static REPORT_CANCELLED = 'cancelled';
  static CANCELLED = 'cancel';
}

export class CardiologyStatus {
  static PENDING = 'pending';
  static PATIENT_ARRIVED = 'patient_arrived';
  static REPORT_DRAFTED = 'report_drafted';
  static ASSIGNED_TO_DOCTOR = 'assigned_to_doctor';
  static REPORT_REVERTED_FOR_AMENDMENT = 'report_reverted_for_amendment';
  static REPORT_REVERTED_FOR_ADDENDUM = 'report_reverted_for_addendum';
  static REPORT_SIGNED_OFF = 'report_signed_off';
  static REPORT_REJECTED = 'report_rejected';
  static REPORT_CANCELLED = 'cancelled';
  static CANCELLED = 'cancel';
}

export function medexDepositStatusDisplayName(status: DepositStatus) {
  switch (status) {

    case DepositStatus.CLOSED:
      return "Closed";
    case DepositStatus.CANCELLED:
      return "Cancelled";
    case DepositStatus.CANCELLATION_IN_PROGRESS:
      return "Cancellation In Progress";
    case DepositStatus.DEPOSITED:
      return "Deposited";
    case DepositStatus.CONVERTED:
      return "Converted";
    case DepositStatus.PARTIALLY_CONVERTED:
      return "Partially Converted";
    case DepositStatus.NEW:
      return "New";
  }
}

export enum RefundTypes {
  REFUNDABLE = 'refundable',
  NON_REFUNDABLE = 'nonRefundable',
  CANCEL_WITH_OUT_REFUNDABLE = 'cancelWithoutRefundable',
}

export enum ApprovalFlowTypes {
  RETAIL_REFUNDABLE = 'retail_refund_approval',
  RETAIL_NON_REFUNDABLE = 'retail_non_refund_approval',
  RETAIL_CANCEL_WITH_OUT_REFUNDABLE = 'retail_cancellation_approval',
  RETAIL_ZERO_REFUND = 'retail_zero_refund_approval',
  CORPORATE_REFUNDABLE = 'corporate_refund_approval',
  CORPORATE_NON_REFUNDABLE = 'corporate_non_refund_approval',
  CORPORATE_CANCEL_WITH_OUT_REFUNDABLE = 'corporate_cancellation_approval',
  CORPORATE_ZERO_REFUND = 'corporate_zero_refund_approval',
  PHARMACY_APPROVAL = 'pharmacy_approval',
  PHARMACY_REFUND_APPROVAL ='pharmacy_refund_approval',
  PHARMACY_NON_REFUND_APPROVAL ='pharmacy_non_refund_approval',
  PHARMACY_CANCELLATION_APPROVAL ='pharmacy_cancellation_approval',
  PHARMACY_ZERO_REFUND_APPROVAL='pharmacy_zero_refund_approval'
}


export class Pacs_Proc_Priority {
  Proc_Priority = [
    'STAT',
    'HIGH',
    'ROUTINE',
    'MEDIUM',
    'LOW'
  ]
}

export function truncateToFixed(num: number, decimals: number) {
  const factor = Math.pow(10, 2);
  return (Math.round(num * factor) / factor).toFixed(decimals);
}
export function truncateToDecimals(value: number, decimals: number) {
  const factor = Math.pow(10, decimals);
  return Math.floor(value * factor) / factor;
}
export enum LeadsStatus {
  CREATED = "CREATED",
  CONVERTED="CONVERTED",
  CANCELLED = "cancelled"
}