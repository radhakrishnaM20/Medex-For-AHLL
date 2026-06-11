import { pharmacyFormProps } from "../types";

export enum HTTP_METHODS {
  GET = "get",
  POST = "post",
  PUT = "put",
  PATCH = 'patch',
  DELETE = "delete",
}

export enum PREFERENCE_TYPES {
  ADMIN_USER_RIGHTS = 'ADMIN_USER_RIGHTS',
  BILLING = "BILL_WISE_DISCOUNT",//"BILLING",
  USER_PRISM_INTEGRATION = "USER_PRISM_INTEGRATION",
  DISCOUNT_PLANS = "DISCOUNT_PLANS",
  USER_REGISTRATION_FEE = "USER_REGISTRATION_FEE",
  HEADER_LOGO = "HEADER_LOGO",
  TAX_TYPES = "TAX_TYPES",
  FOOTER_CONTENT = "FOOTER_CONTENT",
  RATE_CARDS = "RATE_CARDS",
  AHLL_APP_SCOPES = "AHLL_APP_SCOPES",
  MEDEX_CHECKOUT = "PAYMENT_MODES", // "MEDEX_CHECKOUT",
  AHLL_APPROVAL_AUTHORITIES = "AHLL_APPROVAL_AUTHORITIES",
  CONSULTATION_RATE_CARDS = "CONSULTATION_RATE_CARDS",
  BILLING_BUTTONS = "BILLING_BUTTONS",
  CUSTOMER_PANEL_TABS = "CUSTOMER_PANEL_TABS",
  REGISTRATION_FEE_WAIVE_OFF = "REGISTRATION_FEE_WAIVE_OFF",
  DEATH_REASON = "DEATH_REASONS",
  PATIENT_DEATH = "PATIENT_DEATH",
  ORDER_CANCEL_ALLOWED_DAYS = "ORDER_CANCEL_ALLOWED_DAYS",
  CASH_LIMIT_PER_DAY = "CASH_LIMIT_PER_DAY",
  PATIENT_MODIFY_ACTIONS = "PATIENT_MODIFY_ACTIONS",
  CUSTOMER_DASHBOARD_TABS = "CUSTOMER_DASHBOARD_TABS",
  SALUTATIONS = "SALUTATIONS",
  PRINT_LOGOS = "PRINT_LOGOS",
  RADIOLOGY_PRINT_LOGOS = "RADIOLOGY_PRINT_LOGOS",
  PROCEDURE_PRINT_LOGOS = 'PROCEDURE_PRINT_LOGOS',
  PHARMACY_PRINT_LOGOS = "PHARMACY_PRINT_LOGOS",
  CARDIOLOGY_PRINT_LOGOS = "CARDIOLOGY_PRINT_LOGOS",
  SOURCE_OF_AWARENESS = "SOURCE_OF_AWARENESS",
  RELATIONS = "RELATIONS",
  VALUE_TRANSFER_TEMPLATE = "VALUE_TRANSFER_TEMPLATE",
  POSTBILL_DISCOUNT_APPROVALL_TEMPLATE = "POSTBILL_DISCOUNT_APPROVALL_TEMPLATE",
  DISCOUNT_APPROVAL_TEMPLATE = "DISCOUNT_APPROVAL_TEMPLATE",
  RETAIL_APPROVAL_TEMPLATE = "RETAIL_APPROVAL_TEMPLATE",
  CORPORATE_APPROVAL_TEMPLATE = "CORPORATE_APPROVAL_TEMPLATE",
  DEPOSIT_APPROVAL_TEMPLATE = "DEPOSIT_APPROVAL_TEMPLATE",
  EMI_APPROVAL_TEMPLATE = "EMI_APPROVAL_TEMPLATE",
  DEPOSIT_LIMIT = "DEPOSIT_LIMIT",
  REGISTRATION_CONCENT_FORM = "REGISTRATION_CONCENT_FORM",
  PHLEBO_CONCENT_FORM = "PHLEBO_CONCENT_FORM",
  ONE_APOLLO_CONFIG = "ONE_APOLLO_CONFIG",
  ONEHUB_USER_RIGHTS = "ONEHUB_USER_RIGHTS",
  SUB_GROUP_CONFIG = "SUB_GROUP_CONFIG",
  CANCELLATION_REASONS = "CANCELLATION_REASONS",
  REPORT_TEMPLATES = "REPORT_TEMPLATES",
  PATIENT_DETAILS = "PATIENT_DETAILS",
  PAYMENT_DETAILS = "PAYMENT_DETAILS",
  DAY_BOOK = "DAY_BOOK",
  TAX_REPORT = "TAX_REPORT",
  BILL_REPORT = "BILL_REPORT",
  BILL_CHARGE_REPORT = "BILL_CHARGE_REPORT",
  REFERENCE_TYPES = "REFERENCE_TYPES",
  PREFIXES = "PREFIXES",
  REPORTS_TEMPLATE_CONFIG = "REPORTS_TEMPLATE_CONFIG",
  APPOINTMENT_SCHEDULER = "APPOINTMENT_SCHEDULER",
  TRANSFER_AVAILABLE_FACILITIES = "TRANSFER_AVAILABLE_FACILITIES",
  CONSENT_AND_SIGNATURE = "CONSENT_AND_SIGNATURE",
  SESSION_TIME_OUT = "SESSION_TIME_OUT",
  IS_PACS_REQUIRED = "IS_PACS_REQUIRED",
  PAYMENT_MODES = "PAYMENT_MODES",
  IS_CREDITBILL_REQUIRED = 'IS_CREDITBILL_REQUIRED',
  INVOICE_PRINTER_CONFIG = 'INVOICE_PRINTER_CONFIG',
  DISCOUNT_PLAN_CATEGORIES = 'DISCOUNT_PLAN_CATEGORIES',
  BANK_NAMES = "BANK_NAMES",
  CORPORATE_PAYMENT_MODES = "CORPORATE_PAYMENT_MODES",
  BANK_CARD_TYPES = "BANK_CARD_TYPES",
  DIAGNOSTICS = "DIAGNOSTICS",
  EMR_CONFIGURATION = "EMR_CONFIGURATION",
  IP_MODULE_RIGHTS = "IP_MODULE_RIGHTS",
  ABHA_MILESTONE = "ABHA_MILESTONE",
  // USER_REGISTRATION_FEE = "USER_REGISTRATION_FEE"
}

export enum PAYMENT_MODES {
  CASH = "Cash",
  PHONEPE = "Phonepe",
  GPAY = "G pay",
  NETBANKING = "Net Banking",
  LOYALTYPOINT = "apollo_loyalty_points",
  PINELABS = "pinelabs",
  UPI = "UPI",
  EMI = "EMI",
  DEPOSIT = "Deposit",
  CREDIT_CARD = "Credit Card",
  DEBIT_CARD = "Debit Card",
  REFUND = "Refund",
  NEFT = "NEFT",
  DEPOSIT_DEBIT = "debit",
  CARD = "Card",
  WALLET = "Wallet",
  DEPOSITSERVICE = "Deposit Service",
  Bill_Credit = "Bill Credit",
  DEPOSIT_Credit = "Deposit Credit",
  SELF_REFUND = "Self_Refund",
  RAZORPAY = "razorpay",
  EARLY_FIN = "Early Fin",
  MEDEX_WALLET = "medex_wallet",
  PAYTM = "Paytm",
  UPIPAYMENT = "UPI Payment",
  PATIENTFINANCE = "Patient Finance",
  BAJAJFINANCE = "Bajaj Fin",
  EARLYFINANCE = "Early Fin",
  MEDEX_PATIENTDEPOSIT = "medex_patientDeposit",
  PAYMENT_GATEWAY = "Payment Gateway",
  CHEQUE = "cheque",
  CORPORATE_DEPOSIT = "corporate_Deposit",
}
export enum PAYMENT_MODES_RESPONSE {
  PHONEPE = "Phone pe",
  GPAY = "G pay",
  NETBANKING = "netbanking",
  LOYALTYPOINT = "apollo_loyalty_points",
  RAZORPAY = "razorpay",
  PINELABS = "pinelabs",
  DEPOSIT = "medex_patientDeposit",
  UPI = "upi",
  DEPOSITSERVICE = "Deposit Service",
  CREDIT_CARD = "CreditCard",
  DEBIT_CARD = "DebitCard",
  REFUND = "refund",
  NEFT = "NEFT",
  CARD = "card",
  WALLET = "wallet",
  Bill_Credit = "Bill Credit",
  DEPOSIT_Credit = "Deposit Credit",
  SELF_REFUND = "Self_Refund",
  MEDEX_WALLET = "medex_wallet",
  PAYTM = "Paytm",
  UPIPAYMENT = "Upi Payment",
  PATIENTFINANCE = "Patient Finance",
  BAJAJFINANCE = "Bajaj Fin",
  EARLYFINANCE = "Early Fin",
  PAYMENT_GATEWAY = "Payment GateWay",
  CHEQUE = "cheque"
}

export enum RECEIPT_TYPE {
  CASH_PARTIAL_PAYMENT = "Partial",
  CASH_FULL_PAYMENT = "Full",
  SPONSOR_BILL_INVOICE = "Sponsor",
  DEPOSIT_CREDIT = "Credit",
  DEPOSIT_DEBIT = "Debit",
  NEFT = "NEFT",
  LOYALTY_POINTS = "Loyalty Points",
  DEPOSIT = "medex_patientDeposit",
  REFUNDABLE = "Refundable",
  NON_REFUNDABLE = "Non-Refundable",
  CREDITED = "Credited"
}

export enum BILL_TYPE {
  CASH_PARTIAL_PAYMENT = "CASH_PARTIAL_PAYMENT",
  CASH_FULL_PAYMENT = "CASH_FULL_PAYMENT",
  SPONSOR_BILL_INVOICE = "SPONSOR_BILL_INVOICE",
  CREDIT = 'credit',
  DEBIT = 'debit',
  REFUNDABLE = "refundable",
  NON_REFUNDABLE = "nonRefundable",
  CREDITED = "Credited"

}
export enum REPORT_TYPE {
  CARDIOLOGY_REPORT = "CARDIOLOGY_REPORT",
  RADIOLOGY_REPORT = "RADIOLOGY_REPORT",
  IT_DOSE_LAB_REPORT_COMBINED = "IT_DOSE_LAB_REPORT_COMBINED",
  IT_DOSE_LAB_REPORT = "IT_DOSE_LAB_REPORT",
  PRESCRIPTION = "Prescription",
  CARE_CONSOLE_PRESCRIPTION = 'CARE_CONSOLE_PRESCRIPTION',
  PROCEDURE_REPORT = "PROCEDURE_REPORT",
  DENTAL_EMR_PRESCRIPTION = "DENTAL_EMR_PRESCRIPTION",
  OPTHAL_PRESCRIPTION = "OPTHAL_PRESCRIPTION",
  MEDICAL_CERTIFICATE = "MEDICAL_CERTIFICATE",
  NUERO_SLEEP="NUERO_SLEEP"
}

export const customerDefaultValues: pharmacyFormProps = {
  salutation: "",
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  phoneNumber: "",
  location: "",
  pincode: "",
  area: "",
  city: "",
  state: "",
  country: "",
};

export const inputFields: {
  id: number;
  label: keyof pharmacyFormProps;
  field: string;
  type: string;
  maxLength?: number;
  required: boolean
}[] = [
    { id: 1, label: "salutation", field: "dropdown", type: "text", required: true },
    { id: 2, label: "gender", field: "radio", type: "text", required: true },
    { id: 3, label: "firstName", field: "input", type: "text", maxLength: 128, required: true },
    { id: 4, label: "lastName", field: "input", type: "text", maxLength: 128, required: true },
    { id: 5, label: "dateOfBirth", field: "datePicker", type: "text", required: false },
    { id: 6, label: "phoneNumber", field: "input", maxLength: 10, type: "number", required: true },
  ];
export const genderFields = ["Male", "Female", "Others"];

export const addressFields: {
  id: number;
  label: keyof pharmacyFormProps;
  field: string;
  maxLength?: number;
  required: boolean;
}[] = [
    { id: 1, label: "location", field: "input", maxLength: 256, required: false },
    { id: 2, label: "pincode", field: "input", maxLength: 10, required: false },
    { id: 3, label: "area", field: "input", maxLength: 256, required: false },
    { id: 4, label: "city", field: "input", maxLength: 256, required: false },
    { id: 5, label: "state", field: "input", maxLength: 256, required: false },
    { id: 6, label: "country", field: "input", maxLength: 128, required: false },
  ];