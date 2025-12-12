import moment from "moment";
import { store } from "../redux/store";
import JsBarcode from "jsbarcode";
import PharmacyUsersService from "../services/pharmacyUsers.service";
import {
  ApprovalFlowTypes,
  MedexOrderStatus,
  MedexOrderType,
  DiscountType,
  DiscountStatus,
  DISCOUNT_APPLICABLE_TYPE,
  DISCOUNT_TYPES,
} from "../models/MedexOrder";
import referralService from "../services/referrals.service";
import PharmacyOrdersService from "../services/pharmacyOrders.service";
import he from "he";
import { htmlToText } from "html-to-text";
import "moment-precise-range-plugin";
import { DateTime } from "luxon";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { nanoid } from "nanoid";

dayjs.extend(utc);

export const safeArrayValue = (value: any) => value?.length && !!value;

// export const dobInEpochToAge = (epoch: number) => {
//     const today = moment();
//     return today.diff(moment(epoch * 1000), "year");
// }
export const calculateAge = (days: any, months: any, years: any) => {
  // debugger;
  let ageParts = [];

  if (years > 0) {
    ageParts.push(`${years}Yrs`);
  }
  if (months > 0 || (years > 0 && months >= 0)) {
    ageParts.push(`${months}Mths`);
  }
  if (days > 0 || (months > 0 && days >= 0)) {
    ageParts.push(`${days}Days`);
  }

  if (ageParts.length === 0) {
    return "0 Days";
  }

  return ageParts.join(" ");
};

export const calculateAgeByDOB = (dobEpoch: number) => {
  // debugger;
  if (dobEpoch == null || isNaN(dobEpoch)) {
    return; // Guard clause for invalid input
  }

  const dob = DateTime.fromSeconds(dobEpoch, { zone: "utc" }).startOf("day");
  const today = DateTime.utc().startOf("day");

  const diff = today.diff(dob, ["years", "months", "days"]).toObject();

  const ageParts = [];
  if (diff.years) {
    ageParts.push(`${Math.floor(diff.years)}Yrs`);
  }
  if (diff.months) {
    ageParts.push(`${Math.floor(diff.months)}Mths`);
  }
  if (diff.days) {
    ageParts.push(`${Math.floor(diff.days)}Days`);
  }

  return ageParts.join(" ");
};

export const dobInEpochToAge = (dob: any) => {
  if (dob == null || dob === "") {
    return false;
  } else {
    var currentDate = new Date(dob);

    // var diffYears = currentDate.getFullYear();
    // var diffMonths = currentDate.getMonth();
    // var diffDays = currentDate.getDate();

    // var now = new Date();
    // var currentYear = now.getFullYear();
    // var currentMonth = now.getMonth();
    // var currentDay = now.getDate();

    // let yearAge = currentYear - diffYears;

    // let monthAge;
    // if (currentMonth >= diffMonths) {
    //   monthAge = currentMonth - diffMonths;
    // } else {
    //   yearAge--;
    //   monthAge = 12 + currentMonth - diffMonths;
    // }

    // let dateAge;
    // if (currentDay >= diffDays) {
    //   dateAge = currentDay - diffDays;
    // } else {
    //   monthAge--;
    //   dateAge = 31 + currentDay - diffDays;

    //   if (monthAge < 0) {
    //     yearAge--;
    //     monthAge = 11; // Set to 11 if borrowing a month
    //   }
    // }

    let today = new Date();

    let yearAge = today.getFullYear() - currentDate?.getFullYear();
    let monthAge = today.getMonth() - currentDate?.getMonth();
    let dateAge = today.getDate() - currentDate?.getDate();
    // dateAge += 1;
    if (monthAge < 0) {
      yearAge--;
      monthAge += 12;
    }

    if (dateAge < 0) {
      monthAge--;
      const lastMonth = new Date(today?.getFullYear(), today?.getMonth(), 0);
      dateAge += lastMonth.getDate();
    }
    // Constructing the age string
    let ageParts = [];

    if (yearAge > 0) {
      ageParts.push(`${yearAge}Yrs`);
    }
    if (monthAge >= 0) {
      ageParts.push(`${monthAge}Mths`);
    }
    if (dateAge >= 0) {
      ageParts.push(`${dateAge}Days`);
    }

    // If ageParts is empty, it means the age is 0 days
    if (ageParts.length === 0) {
      return "0 Days";
    }

    return ageParts.join(" ");
  }
};

export const getDetailedAgeFromEpoch = (dobInEpoch: number): string => {
  if (dobInEpoch) {
    const dob = new Date(dobInEpoch * 1000); // Convert epoch to Date
    const today = new Date();

    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();

    // Adjust if the birthday hasn't happened yet this month
    if (days < 0) {
      months--;
      const previousMonth = new Date(today.getFullYear(), today.getMonth(), 0); // Last day of previous month
      days += previousMonth.getDate();
    }

    // Adjust if the birth month hasn't occurred yet this year
    if (months < 0) {
      years--;
      months += 12;
    }

    return `${years} Yrs ${months} Mths ${days} Days`;
  } else {
    return "--";
  }
};

export function convertResourceDocToReferrals(data: any[]): any[] {
  let items: any[] = [];
  data.forEach((item: any) => {
    let obj = {
      referralId: item?.resourceId || "",
      clientId: item?.clientId || "",
      contactInfo: {
        email: item?.email || "",
        phoneNumber: item?.phoneNumber || "",
        address: `${item?.address?.address}` || "",
        pincode: item?.address?.pincode || "",
        area: item?.address?.area || "",
        city: item?.address?.district || "",
        state: item?.address?.state || "",
        country: item?.address?.country || "",
      },
      facilities: [...item.facilities],
      metaInfo: {
        ...item.metaInfo,
      },
      referralDisplayId: item.resourceDisplayId,
      referralName: item.user_metadata.fullName,
      referralType: "Internal",
    };
    items.push(obj);
  });
  return items;
}

export const capitalize = (str: string): string => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export function convertString(input: string): string {
  // Replace camelCase and lowercase words with a space-separated format
  const converted = input
    .replace(/([a-z])([A-Z])/g, "$1 $2") // Add space before capital letters
    .replace(
      /([A-Z]+)/g,
      (match) => match.charAt(0).toUpperCase() + match.slice(1).toLowerCase()
    ) // Capitalize first letter and lowercase the rest
    .split(" ")
    .map((word) => {
      // For each word, capitalize the first letter and lowercase the rest
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");

  return converted;
}

export function disableFutureDates(current: any) {
  // Disable dates after today
  return current && current > moment().endOf("day");
}

export function disablePastDates(current: any) {
  // Disable dates before today
  return current && current < moment().endOf("day");
}

export function getDifferences(obj1: any, obj2: any) {
  const differences: any = {};

  for (const key in obj1) {
    // Check if the key exists in both objects
    if (obj2.hasOwnProperty(key)) {
      // Check if the values are different
      if (obj1[key] !== obj2[key]) {
        differences[key] = { oldValue: obj1[key], newValue: obj2[key] };
      }
    }
  }
  return differences;
}

export function convertStringToEpoch(dateString: string) {
  // Convert the dateString to a moment object
  const date = moment(dateString);

  // Format the date to DD/MM/YYYY
  const formattedDate = date.format("DD/MM/YYYY");

  // Get the epoch time (milliseconds since Jan 1, 1970)
  const epochTime = date.unix(); // returns seconds

  return { formattedDate, epochTime };
}

export function formatDate(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };
  return date.toLocaleDateString("en-GB", options);
}

export function formatUnixToDDMMYYYYWithTime(unixTimestamp: any) {
  if (unixTimestamp) {
    const date = new Date(unixTimestamp * 1000); // Convert to milliseconds

    const options: any = {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true, // Use 12-hour format with AM/PM
      timeZone: "Asia/Kolkata", // Specify the timezone
      // weekday: "long", // Full name of the weekday
    };

    return date.toLocaleString("en-IN", options); // Format as DD/MM/YYYY HH:mm:ss
  }
  return "--";
}

export function formatUnixToDDMMYYYY(unixTimestamp: any) {
  const date = new Date(unixTimestamp * 1000); // Convert to milliseconds

  const options: any = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata", // Specify the timezone
  };

  return date.toLocaleDateString("en-IN", options).split("/").join("/"); // Format as DD/MM/YYYY
}

export const generateBarcodeBase64 = (value: string): string => {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, value, {
    format: "CODE128",
    height: 80,
    displayValue: false,
  });
  return canvas.toDataURL("image/png");
};

export function getDirtyValues(original: any, current: any): boolean {
  const dirtyValues: any = {};

  for (const key in current) {
    if (current.hasOwnProperty(key)) {
      // Check if the value has changed
      if (JSON.stringify(original[key]) !== JSON.stringify(current[key])) {
        dirtyValues[key] = current[key];
      }
    }
  }
  return Object.keys(dirtyValues).length > 0;
}

export function lineItemsFormat(data: any) {
  let result: any[] = [];
  if (data) {
    let itemsArr = [...data];
    itemsArr.forEach((item: any) => {
      let obj: any = {
        batchInfo: {
          availableQuantity: item?.available_quantity || 0,
          batchNo: item?.batch_no || "",
          cgst: item?.igst > 0 ? item?.gst_per / 2 : item?.cgst,
          expiryDate: item?.expiry_date || "",
          igst: 0,
          gstPer: Number(item?.gst_per) || 0,
          mrp: item?.mrp || 0,
          packMrp: item?.pack_mrp || 0,
          sgst: item?.igst > 0 ? item?.gst_per / 2 : item?.sgst,
          unitCost: item?.unit_cost || 0,
        },
        cancelRequestRaised: false,
        chargeHeadInfo: {},
        discountInfo: {
          discount: 0,
          discountRule: [],
          discountType: DiscountType?.PERCENTAGE,
          isDiscountApplicable: true,
        },
        group: {},
        hsnCode: item?.id_hsn_code || "",
        inclusions: [],
        itemCategory: item?.category || "",
        itemCode: item?.item_code || "",
        itemDescription: "",
        itemId: item?.item_id || "",
        itemName: item?.item_name || "",
        itemSubCategory: item?.sub_category || "",
        itemType: "pharmacy",
        manufacturer: item?.manufacturer || "",
        mrp: roundToTwo(Number(item.mrp)),
        netValue: 0, // price + tax
        packSize: item?.pack_size || 1,
        price: 0,
        priceAfterDiscount: 0,
        quantity: 0,
        saleUOM: item?.uom || "",
        specification: item?.specification || "",
        status: "created",
        statusLog: [],
        subGroup: {},
        targetFacilityInfo: {},
        taxAmount: 0,
        taxAmounts: [],
        taxGroupInfo: {},
        taxAfterDiscount: 0,
        totalAfterDiscount: 0,
        unitPrice: roundToTwo(Number(item.mrp)),
      };
      result.push(obj);
    });
  }
  return result;
}

export const getTodayDate = () => {
  return new Date().toISOString().split("T")[0];
};

export async function convertIntoOrderObj(
  data: any,
  referredDoctor?: any,
  careCenterInfo?: any
) {
  let obj: any = {
    agreementInfo: data?.agreementInfo || {},
    amountPaid: data.amountpaid || 0,
    billType: data.billType || "",
    cancelInfo: data.cancelInfo || {},
    capAppointmentId: "",
    careCenterInfo: data?.careCenterInfo || careCenterInfo,
    changelog: data.changelog || [],
    clientId: data.clientId,
    orderRefId: data.orderRefId || "",
    closedInfo: data.closedInfo || {},
    customerInfo: data.customerInfo || {},
    customerToPay: roundToTwo(
      data.lineItems.reduce(
        (acc: any, item: any) => acc + item.totalAfterDiscount,
        0
      )
    ),
    discountInfo: data.discountInfo || {},
    dueAmount: roundToTwo(
      data.lineItems.reduce(
        (acc: any, item: any) => acc + item.totalAfterDiscount,
        0
      ) - Number(data.amountPaid || 0)
    ),
    employerInfo: data?.employerInfo || {},
    facilityInfo: data.facilityInfo || 0,
    genericDocumentsUpload: [],
    invoiceBlobURL: "",
    invoiceInfo: data.invoiceInfo || {},
    isClosedOrderSentToAR: false,
    isRoundOffEnabled: data.isRoundOffEnabled || false,
    lineItems: data.lineItems,
    metaInfo: data.metaInfo || {},
    orderBillId: data.orderBillId || "",
    orderDisplayId: data.orderDisplayId || "",
    orderId: data.orderId || "",
    openInfo: data.openInfo || "",
    orderType: data.orderType || MedexOrderType.PHARMACY,
    payments: data.payments || [],
    postBillDiscount: data.postBillDiscount || 0,
    prescribedInfo: data.prescribedInfo || {},
    referralInfo: data.referralInfo || {},
    refundableAmount: data.refundableAmount || 0,
    refundInfo: data.refundInfo || {},
    rejectInfo: data.rejectInfo || {},
    roundOffAmount: data.roundOffAmount || 0,
    status: data.status || "new",
    sourceOfAwareness: data.sourceOfAwareness || {},
    supportedDocuments: [],
    taxAfterDiscount: roundToTwo(
      data.lineItems.reduce(
        (acc: any, item: any) => acc + item.taxAfterDiscount,
        0
      )
    ),
    priceAfterDiscount: roundToTwo(
      data.lineItems.reduce(
        (acc: any, item: any) => acc + item.priceAfterDiscount,
        0
      )
    ),
    totalAfterDiscount: roundToTwo(
      data.lineItems.reduce(
        (acc: any, item: any) => acc + item.totalAfterDiscount,
        0
      )
    ),
    totalAmount: roundToTwo(
      data.lineItems.reduce((acc: any, item: any) => acc + item.netValue, 0)
    ),
    totalTaxAmounts: [
      {
        type: "CGST",
        amount: roundToTwo(
          data.lineItems.reduce(
            (accm: any, item: any) => accm + item.cgstAfterDiscount,
            0
          )
        ),
      },
      {
        type: "SGST",
        amount: roundToTwo(
          data.lineItems.reduce(
            (accm: any, item: any) => accm + item.sgstAfterDiscount,
            0
          )
        ),
      },
    ],
    valueTransferInfo: {},
  };
  if (referredDoctor && Object.keys(referredDoctor).length > 0) {
    const doctorInfo: any = await referralService.listReferrals(
      referredDoctor.label
    );
    const resourceDocs: any = await referralService.listDoctors(
      referredDoctor.label
    );
    let docReferrals = convertResourceDocToReferrals(resourceDocs.data.data);
    let docList = doctorInfo?.data?.referrals || [];
    docList = [...docReferrals, ...docList];
    // const docList: any = store.getState().pharmacyOrders.referralDoctors;
    let docData: any = docList.find(
      (item: any) => item.referralName === referredDoctor.label
    );

    obj.referralInfo = {
      contactInfo: {
        address: docData.contactInfo.address,
        email: docData.contactInfo.email,
        phoneNumber: docData.contactInfo.phoneNumber,
      },
      clientId: docData.clientId,
      referralId: docData.referralId,
      referralName: docData.referralName,
      referralType: docData.referralType,
      referralTypeId: docData.referralDisplayId,
    };
  } else {
    obj.referralInfo = {
      contactInfo: {
        address: "",
        email: "",
        phoneNumber: 0,
      },
      clientId: "",
      referralId: "",
      referralName: "Self",
      referralType: "Self",
      referralTypeId: "Self",
      referralDisplayId: null,
    };
  }
  let activeDiscount = store.getState().pharmacyOrders.activeDiscount;
  if (Object.keys(activeDiscount).length > 0) {
    if (activeDiscount?.planId === DISCOUNT_TYPES.DISCRETIONARY) {
      if (
        activeDiscount?.planType &&
        activeDiscount?.planType === "service_wise"
      ) {
        obj.discountInfo = {
          ...activeDiscount,
          discountStatus: activeDiscount.discountStatus
            ? activeDiscount.discountStatus
            : activeDiscount.isApprovalRequired
            ? DiscountStatus.pending
            : DiscountStatus.canProceed,
          isApprovalRequired: activeDiscount.isApprovalRequired,
          isDocumentsRequired: false,
          planId: activeDiscount.planId,
          planName: activeDiscount.planName,
          planCategory: activeDiscount.planCategory,
        };
      } else {
        let activeItem = data.lineItems.find((item: any) => {
          if (item.discountInfo.isDiscountApplicable) {
            return true;
          }
        });
        obj.discountInfo = {
          ...activeDiscount,
          discountInfo: {
            discountType: activeItem.discountInfo.discountType,
            discount: activeItem.discountInfo.discount,
          },
          discountStatus: activeDiscount.discountStatus
            ? activeDiscount.discountStatus
            : activeDiscount.isApprovalRequired
            ? DiscountStatus.pending
            : DiscountStatus.canProceed,
          isApprovalRequired: activeDiscount.isApprovalRequired,
          isDocumentsRequired: false,
          planId: activeDiscount.planId,
          planName: activeDiscount.planName,
          planCategory: activeDiscount.planCategory,
        };
      }
    } else {
      let activeItem = data.lineItems.find((item: any) => {
        if (item.discountInfo.isDiscountApplicable) {
          return true;
        }
      });
      obj.discountInfo = {
        ...activeDiscount,
        discountInfo: {
          discountType: activeItem.discountInfo.discountType,
          discount: activeItem.discountInfo.discount,
        },
        discountStatus: activeDiscount.discountStatus
          ? activeDiscount.discountStatus
          : activeDiscount.isApprovalRequired
          ? DiscountStatus.pending
          : DiscountStatus.canProceed,
        isApprovalRequired: activeDiscount.isApprovalRequired,
        isDocumentsRequired: false,
        planId: activeDiscount.planId,
        planName: activeDiscount.planName,
        planCategory: activeDiscount.planCategory,
      };
    }
  } else {
    obj.discountInfo = {};
  }
  return obj;
}

export async function compareOrderInfo(activeOrder: any) {
  try {
    const pharmacyOrdersService = new PharmacyOrdersService();
    let orderInfo: any = await pharmacyOrdersService.getOrders({
      orderId: activeOrder.orderId,
    });
    if (activeOrder.metaInfo.updatedAt !== orderInfo.metaInfo.updatedAt) {
      throw new Error("Invalid Operation. Reload and try again.");
    }
  } catch (error: any) {
    console.error(error);
    throw new Error("Invalid Operation.");
  }
}

export async function convertOrderObjIntoUserAndOrder(data: any) {
  const pharmacyUsers = new PharmacyUsersService();
  let userData = await pharmacyUsers.searchUserByMobileNumber(
    data.customerInfo.phoneNumber
  );
  let lineItems: any[] = [];
  data.lineItems.forEach((item: any) => {
    let obj = {
      item_name: item.itemName,
      item_code: item.itemCode,
      batch_quantity: item.batchInfo,
      quantity: item.quantity,
      unit_cost: item.unitPrice,
      mrp: item.price,
    };
    lineItems.push(obj);
  });
  return { lineItems: lineItems, user: userData };
}

export function roundToTwo(value: number) {
  const factor = Math.pow(10, 2);
  return Math.round(value * factor) / factor;
}

export function toConstantCase(str: string) {
  return str
    .trim() // Remove leading/trailing spaces
    .replace(/\s+/g, "_") // Replace spaces with underscores
    .toUpperCase(); // Convert to uppercase
}

export const getImageSize = (
  src: string
): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    if (!src) {
      return resolve({ width: 1, height: 0.1 });
    }

    const img = new Image();
    img.crossOrigin = "anonymous"; // Needed for external images
    img.onload = () => {
      resolve({ width: img.width, height: img.height - 10 });
    };
    img.onerror = () => {
      resolve({ width: 0, height: 0 }); // Or reject if you want to handle errors differently
    };
    img.src = src;
  });
};

export const convertImageUrlToBase64 = async (
  url: string
): Promise<string | null> => {
  if (!url) {
    return null; // or return '' based on your preference
  }

  try {
    const response = await fetch(url);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string); // base64 result
      reader.onerror = reject;
      reader.readAsDataURL(blob); // Converts to base64
    });
  } catch (error) {
    console.error(`Failed to fetch image from URL: ${url}`, error);
    return null; // or throw error if you want to propagate
  }
};

export function convertApprovalHeirarchyObject(
  data: any,
  lineItems: any,
  formVals?: any
) {
  let obj: any = {
    approvalLog: {
      sourceId: data.orderId,
      approvalType: ApprovalFlowTypes.PHARMACY_ZERO_REFUND_APPROVAL,
      facilityId: data.facilityInfo.facilityId,
      sourceInfo: {
        orderId: data.orderId,
        orderDisplayId: data.orderDisplayId,
        orderBillId: data.orderBillId,
        clientId: data.clientId,
        status: data.status || MedexOrderStatus.CANCELLATION_IN_PROGRESS,
        customerInfo: { ...data.customerInfo },
        facilityInfo: { ...data.facilityInfo },
        referralInfo: { ...data.referralInfo },
        discountInfo: { ...data.discountInfo },
        employerInfo: { ...data.employerInfo },
        rateCardInfo: { ...data.rateCardInfo },
        agreementInfo: { ...data.agreementInfo },
        changelog: [...data.changelog],
        lineItems: [...lineItems],
        deletedLineItems: [],
        totalAmount: roundToTwo(data.totalAmount),
        dueAmount: roundToTwo(data.totalAfterDiscount - data.amountPaid),
        employerToPay: 0,
        customerToPay: roundToTwo(data.totalAfterDiscount),
        amountPaid: roundToTwo(data.amountPaid),
        openInfo: { ...data.openInfo },
        closedInfo: { ...data.closedInfo },
        cancelInfo: { ...data.cancelInfo },
        refundInfo: {
          accountName: "",
          accountNo: "",
          ifsc: "",
          bankName: "",
          accountType: "",
          refundMode: "",
          refundType: "",
          documents: [],
          refundRemarks: "",
        },
        visitId: "",
        RefundPatientDepositAmount: {
          refundPatientDepositAmount: 0,
          refundedAt: 0,
          refundIssuedBy: "",
        },
        payments: [...data.payments],
        prescribedInfo: {
          doctorId: "",
          doctorName: "",
          doctorDisplayId: "",
        },
        supportedDocuments: [],
        orderType: data.orderType || MedexOrderType.PHARMACY,
        medexorderId: "",
        checkoutId: data.checkoutId,
        rejectInfo: { ...data.rejectInfo },
        sponsorInfo: {},
        customPriceRemarks: "",
        refundableAmount: 0,
        valueTransferInfo: {
          lineItems: [],
          rejectInfo: {
            rejectedAt: 0,
            rejectedBy: "",
            rejectedReason: "",
            description: "",
          },
        },
        visitDisplayId: "",
        totalAfterDiscount: roundToTwo(data.totalAfterDiscount),
        remarks: "",
        taxAfterDiscount: roundToTwo(data.taxAfterDiscount),
        orderCancellationDays: 0,
        refundAmount: 0,
        postBillDiscount: null,
        sourceOfAwareness: {
          awarenessSourceName: "",
          awarenessSourceId: "",
        },
        isComingFromValueTransfer: false,
        billType: data.billType,
        metaInfo: { ...data.metaInfo },
        capAppointmentId: "",
        totalPaidAmount: roundToTwo(data.amountPaid),
      },
    },
  };
  return obj;
}
export function snakeToCamelWithSpaces(snakeStr: string): string {
  return snakeStr
    .split("_") // Split the string by underscores
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) // Capitalize the first letter
    .join(" "); // Join the words with a space
}

export function returnPaymentType(payment: string) {
  switch (payment) {
    case "cash":
      return "Cash";
    case "google_pay":
      return "G pay";
    case "phonepe":
      return "Phonepe";
    case "paytm":
      return "Paytm";
    case "neft":
      return "NEFT";
    case "upi":
      return "UPI Payment";
    case "credit_card":
      return "Credit Card";
    case "debit_card":
      return "Debit Card";
    case "payment_gateway":
      return "Payment Gateway";
    case "patient_deposit":
      return "Patient Deposit";
    case "patient_finance":
      return "Patient Finance";
    case "bajaj_finance":
      return "Bajaj Fin";
    case "early_finance":
      return "Early Fin";
    case "one_apollo":
      return "One Apollo";
    case "cheque":
      return "cheque";
    default:
      return undefined;
  }
}

export const getAgeFromEpoch = (dob: any) => {
  let monthAge: any;

  var currentDate = new Date(dob);
  if (dob == null || dob == "") {
    return false;
  } else {
    var diffYears = currentDate.getFullYear();
    var diffMonths = currentDate.getMonth();
    var diffDays = currentDate.getDate();

    var now = new Date();
    var currentYear = now.getFullYear();
    var currentMonth = now.getMonth();
    var currentDay = now.getDate();

    let yearAge = currentYear - diffYears;

    if (currentMonth >= diffMonths) monthAge = currentMonth - diffMonths;
    else {
      yearAge--;
      monthAge = 12 + currentMonth - diffMonths;
    }

    if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
    else {
      monthAge--;
      var dateAge = 31 + currentDay - diffDays;

      if (monthAge < 0) {
        yearAge--;
      }
    }
    let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
      monthAge == -1 ? 11 : monthAge
    }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
    return age;
  }
};

export function htmlToPlainText(rawHtml: string): any {
  if (!rawHtml || typeof rawHtml !== "string") return [];

  // Step 1: Decode any encoded HTML
  const decodedHtml = he.decode(rawHtml);

  // Step 2: Extract each tag block like <h3>...</h3>, <p>...</p>, etc.
  const tagBlocks = decodedHtml.match(/<[^>]+>[\s\S]*?<\/[^>]+>/g) || [];

  // Step 3: Convert each block into a clean plain text row
  const rows = tagBlocks
    .map((tag) =>
      htmlToText(tag, {
        wordwrap: false,
        selectors: [{ selector: "strong", format: "inline" }],
      }).trim()
    )
    .filter((line) => !!line); // remove empty lines

  return rows;
}

export function formatDateIST(epochTimestamp: number): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short", // "Jun"
    day: "2-digit", // "02"
    hour: "numeric", // "4"
    minute: "2-digit", // "30"
    hour12: true, // "PM"
  });

  return formatter.format(new Date(epochTimestamp * 1000));
}

export const formatAgeByDOB = (dob: any) => {
  if (!dob) return;

  let dobString;
  if (dob.includes("/")) {
    dobString = dob;
  } else {
    dobString = moment(dob).format("DD/MM/YYYY");
  }

  const [day, month, year] = dobString.split("/");
  const dobDate = new Date(year, month - 1, day);
  const dobMoment = moment(dobDate);
  const today = moment();

  const yearAge = today.diff(dobMoment, "years");
  dobMoment.add(yearAge, "years");

  const monthAge = today.diff(dobMoment, "months");
  dobMoment.add(monthAge, "months");

  const dayAge = today.diff(dobMoment, "days");

  if (yearAge >= 1) {
    return `${yearAge} Yr${yearAge > 1 ? "s" : ""}`;
  } else if (monthAge >= 1) {
    return `${monthAge} Month${monthAge > 1 ? "s" : ""}`;
  } else {
    return `${dayAge} Day${dayAge > 1 ? "s" : ""}`;
  }
};

export const formatAge = (days: any, months: any, years: any) => {
  if (years > 0) {
    return `${years} Yr${years > 1 ? "s" : ""}`;
  } else if (months > 0) {
    return `${months} Month${months > 1 ? "s" : ""}`;
  } else {
    return `${days || 0} Day${days > 1 ? "s" : ""}`;
  }
};

export function convertToUploadFormat(list: any[]) {
  return list.map((item: any) => ({
    uid: item.uid || nanoid(),
    name: item.name,
    status: "done",
    url: item.url,
  }));
}

export const convertPatientDataToFormData = (patientData: any) => {
  if (!patientData) return {};

  const dob = dayjs(patientData.appUserInfo?.dob, "DD/MM/YYYY");
  const now = dayjs();

  // Stepwise age calculation
  let temp = dob.clone();

  const years = now.diff(temp, "year");
  temp = temp.add(years, "year");

  const months = now.diff(temp, "month");
  temp = temp.add(months, "month");

  const days = now.diff(temp, "day");
  return {
    title: patientData?.appUserInfo?.title,
    gender: patientData?.appUserInfo?.gender,
    parentName: patientData?.appUserInfo?.babyOf,
    firstName: patientData?.appUserInfo?.firstName,
    middleName: patientData?.appUserInfo?.middleName,
    lastName: patientData?.appUserInfo?.lastName,
    dateOfBirth: dob,
    age: {
      years,
      months,
      days,
    },
    preferredLanguage: patientData?.appUserInfo?.preferredLanguage,
    mobileNumber: patientData?.appUserInfo?.mobileNumber,
    altMobileNumber: patientData?.appUserInfo?.altMobileNumber || "+91",
    email: patientData?.appUserInfo?.email,
    communicationMobileType: patientData?.appUserInfo?.communicationMobileType,
    tempLocation: patientData?.appUserInfo?.temporaryAddress?.location,
    tempPincode: patientData?.appUserInfo?.temporaryAddress?.pincode,
    tempArea: patientData?.appUserInfo?.temporaryAddress?.area,
    tempCity: patientData?.appUserInfo?.temporaryAddress?.city,
    tempState: patientData?.appUserInfo?.temporaryAddress?.state,
    tempCountry: patientData?.appUserInfo?.temporaryAddress?.country,
    isCurrentAddressPermanent:
      patientData?.appUserInfo?.isCurrentAddressPermanent,
    location: patientData?.appUserInfo?.isCurrentAddressPermanent
      ? patientData?.appUserInfo?.temporaryAddress?.location
      : patientData?.appUserInfo?.permanentAddress?.location,
    pincode: patientData?.appUserInfo?.isCurrentAddressPermanent
      ? patientData?.appUserInfo?.temporaryAddress?.pincode
      : patientData?.appUserInfo?.permanentAddress?.pincode,
    area: patientData?.appUserInfo?.isCurrentAddressPermanent
      ? patientData?.appUserInfo?.temporaryAddress?.area
      : patientData?.appUserInfo?.permanentAddress?.area,
    city: patientData?.appUserInfo?.isCurrentAddressPermanent
      ? patientData?.appUserInfo?.temporaryAddress?.city
      : patientData?.appUserInfo?.permanentAddress?.city,
    state: patientData?.appUserInfo?.isCurrentAddressPermanent
      ? patientData?.appUserInfo?.temporaryAddress?.state
      : patientData?.appUserInfo?.permanentAddress?.state,
    country: patientData?.appUserInfo?.isCurrentAddressPermanent
      ? patientData?.appUserInfo?.temporaryAddress?.country
      : patientData?.appUserInfo?.permanentAddress?.country,
    addressProof:
      patientData?.appUserInfo?.identificationDetails?.addressProof || null,
    addressProofNumber:
      patientData?.appUserInfo?.identificationDetails?.addressProofNumber ||
      null,
    maritalStatus: patientData?.appUserInfo?.personalInfo?.maritalStatus,
    occupation: patientData?.appUserInfo?.personalInfo?.occupation,
    education: patientData?.appUserInfo?.personalInfo?.education,
    bloodGroup: patientData?.appUserInfo?.bloodGroup,
    incomeGroup: patientData?.appUserInfo?.incomeGroup,
    workSector: patientData?.appUserInfo?.WorkSector,
    customerIdentity:
      patientData?.appUserInfo?.identificationDetails?.isCustomerDomestic ||
      false
        ? "Domestic"
        : "International",
    isCustomerMlc:
      patientData?.appUserInfo?.identificationDetails?.isCustomerMlc,
    isCustomerVip:
      patientData?.appUserInfo?.identificationDetails?.isCustomerVip,
    passportNumber:
      patientData?.appUserInfo?.identificationDetails?.passportNumber,
    passportExpiryDate:
      patientData?.appUserInfo?.identificationDetails?.passportExpiryDate,
    addressAsPerPassportNumber:
      patientData?.appUserInfo?.identificationDetails
        ?.addressAsPerPassportNumber,
    docsForInterationalCustomer: convertToUploadFormat(
      patientData?.appUserInfo?.identificationDetails
        ?.docsForInterationalCustomer || []
    ),
    accompaniedBy:
      patientData?.appUserInfo?.identificationDetails?.accompaniedBy,
    policeBatchNumber:
      patientData?.appUserInfo?.identificationDetails?.policeBatchNumber,
    additionalIformation:
      patientData?.appUserInfo?.identificationDetails?.additionalIformation,
    docsForMlcCustomer: convertToUploadFormat(
      patientData?.appUserInfo?.identificationDetails?.docsForMlcCustomer || []
    ),
    docsForVipCustomer: convertToUploadFormat(
      patientData?.appUserInfo?.identificationDetails?.docsForVipCustomer || []
    ),
    mothersName: patientData?.appUserInfo?.personalInfo?.mothersName,
    nextToKinName: patientData?.appUserInfo?.personalInfo?.nextToKinName,
    nextToKinRelation:
      patientData?.appUserInfo?.personalInfo?.nextToKinRelation,
    nextToKinPhoneNo:
      patientData?.appUserInfo?.personalInfo?.nextToKinPhoneNo || "+91",
    nextToKinAddress: patientData?.appUserInfo?.personalInfo?.nextToKinAddress,
    employerName: patientData?.employerInfo?.employerName,
    employerId: patientData?.employerInfo?.employerId,
    insurance: patientData?.employerInfo?.insurance,
    employeeId: patientData?.employerInfo?.employeeId,
    documents: convertToUploadFormat(patientData?.employerInfo?.documents || []),
    dp: patientData?.appUserInfo?.dp,
    consentFormUrl: patientData?.appUserInfo?.consentFormUrl,
    isConsentGiven: patientData?.appUserInfo?.isConsentGiven,
  };
};

export const convertFormDataToPatientObj = (
  data: any,
  patientInfo: any,
  tokenInfo: any
) => {
  let obj: any = {
    uhid: patientInfo.prismUHID || null,
    appUserDisplayId: patientInfo?.appUserDisplayId || null,
    appUserInfo: {
      title: data.title,
      mobileNumber: data.mobileNumber,
      altMobileNumber: data.altMobileNumber || null,
      firstName: data.firstName,
      lastName: data.lastName,
      middleName: data.middleName || null,
      fullName:
        data.middleName && data.middleName.length >= 1
          ? `${data.title} ${data.firstName} ${data.middleName} ${data.lastName}`
          : `${data.title} ${data.firstName} ${data.lastName}`,
      babyOf: data.parentName || null,
      age: data.age.years,
      ageDay: data.age.days,
      ageMonth: data.age.months,
      ageYear: data.age.years,
      dobInEpoch: dayjs(data.dateOfBirth).utc().startOf("day").unix(),
      ahllDobInEpoch: dayjs(data.dateOfBirth).utc().startOf("day").unix(),
      gender: data.gender,
      email: data.email,
      dob: dayjs(data.dateOfBirth).utc().startOf("day").format("DD/MM/YYYY"),
      bloodGroup: data.bloodGroup || null,
      WorkSector: data.workSector || null,
      citizenship: "Indian",
      incomeGroup: data.incomeGroup || null,
      isCurrentAddressPermanent: data.isCurrentAddressPermanent,
      isConsentGiven: data.isConsentGiven,
      hideParmanentAddress: true,
      addressChecked: true,
      isDateAuthentic: true,
      consentFormUrl: data.consentFormUrl || null,
      communication: { emailId: data.email, isEmailVerified: false },
      dp: data.dp || null,
      preferredLanguage: data.preferredLanguage || null,
      personalInfo: {
        nextToKinName: data.nextToKinName || null,
        nextToKinRelation: data.nextToKinRelation || null,
        nextToKinPhoneNo: data.nextToKinPhoneNo || null,
        nextToKinAddress: data.nextToKinAddress || null,
        mothersName: data.mothersName || null,
        caste: "",
        maritalStatus: data.maritalStatus || null,
        occupation: data.occupation || null,
        education: data.education || null,
      },
      identificationDetails: {
        aadharNumber: null,
        addressProof: data.addressProof || null,
        addressProofNumber: data.addressProofNumber || null,
        passportNumber: data.passportNumber || null,
        passportExpiryDate: data.passportExpiryDate
          ? dayjs(data.passportExpiryDate)
              .utc()
              .startOf("day")
              .format("DD/MM/YYYY")
          : null,
        addressAsPerPassportNumber: data.addressAsPerPassportNumber || null,
        accompaniedBy: data.accompaniedBy || null,
        policeBatchNumber: data.policeBatchNumber || null,
        additionalIformation: data.additionalIformation || null,
        docsForInterationalCustomer: data.docsForInterationalCustomer || [],
        isCustomerDomestic: data.customerIdentity === "Domestic" || false,
        isCustomerInternational:
          data.customerIdentity === "International" || false,
        isCustomerVip: data.isCustomerVip || false,
        employeeNumberRequired: false,
        addressChecked: true,
        isCustomerMlc: data.isCustomerMlc || false,
        docsForMlcCustomer: data.docsForMlcCustomer || [],
        docsForVipCustomer: data.docsForVipCustomer || [],
      },
      temporaryAddress: {
        address:
          data.tempLocation && data.tempLocation.length > 0
            ? `${data.tempLocation}, ${data.tempArea}, ${data.tempCity}, ${data.tempState}, ${data.tempCountry}-${data.tempPincode}`
            : `${data.tempArea}, ${data.tempCity}, ${data.tempState}, ${data.tempCountry}-${data.tempPincode}`,
        location: data.tempLocation || null,
        area: data.tempArea || null,
        city: data.tempCity || null,
        state: data.tempState || null,
        country: data.tempCountry || null,
        pincode: data.tempPincode || null,
      },
      permanentAddress: {
        address:
          data.location && data.location.length > 0
            ? `${data.location}, ${data.area}, ${data.city}, ${data.state}, ${data.country}-${data.pincode}`
            : `${data.area}, ${data.city}, ${data.state}, ${data.country}-${data.pincode}`,
        location: data.location || null,
        area: data.area || null,
        city: data.city || null,
        state: data.state || null,
        country: data.country || null,
        pincode: data.pincode || null,
      },
      fdeFeedback: [...patientInfo.appUserInfo?.fdeFeedback],
      communicationMobileType: data.communicationMobileType,
    },
    employerInfo: {
      employerName: data.employerName || null,
      employeeId: data.employeeId || null,
      employerId: data.employerId || null,
      documents: data.documents || [],
      employerTpa: null,
      insurance: null,
      planStarted: null,
      planEnded: null,
      planLimit: null,
      policyHolder: null,
      policyHolderRelation: null,
      policyNumber: null,
      coPay: null,
      availableLimit: null,
    },
    registrationInfo: {
      ...patientInfo.registrationInfo,
    },
    facilities: {
      ...patientInfo.facilities,
    },
    appId: patientInfo.appId || tokenInfo.azp,
    appUserId: patientInfo.appUserId || null,
    medexUID: patientInfo.medexUID,
  };
  return obj;
};
