import moment from "moment";
import { store } from "../redux/store";
import PharmacyUsersService from "../services/pharmacyUsers.service";
import { DiscountType } from "../models/MedexOrder";

export const safeArrayValue = (value: any) => value?.length && !!value;

export const dobInEpochToAge = (dob: any) => {
  if (dob == null || dob === "") {
    return false;
  } else {
    var currentDate = new Date(dob);
    var diffYears = currentDate.getFullYear();
    var diffMonths = currentDate.getMonth();
    var diffDays = currentDate.getDate();

    var now = new Date();
    var currentYear = now.getFullYear();
    var currentMonth = now.getMonth();
    var currentDay = now.getDate();

    let yearAge = currentYear - diffYears;

    let monthAge;
    if (currentMonth >= diffMonths) {
      monthAge = currentMonth - diffMonths;
    } else {
      yearAge--;
      monthAge = 12 + currentMonth - diffMonths;
    }

    let dateAge;
    if (currentDay >= diffDays) {
      dateAge = currentDay - diffDays;
    } else {
      monthAge--;
      dateAge = 31 + currentDay - diffDays;

      if (monthAge < 0) {
        yearAge--;
        monthAge = 11; // Set to 11 if borrowing a month
      }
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
  // Convert to a Date object
  const date: any = new Date(dateString);

  // Format the date to DD/MM/YYYY
  const formattedDate = date.toLocaleDateString("en-GB"); // 'en-GB' formats as DD/MM/YYYY

  // Get the epoch time (milliseconds since Jan 1, 1970)
  const epochTime = date.getTime();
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

export function convertBatchesToProducts(data: any) {
  let prodArr: any[] = [];
  data.forEach((item: any) => {
    item.batch_quantity.forEach((batchItem: any) => {
      let obj = {
        ...item,
        batch_no: batchItem.batch_no,
        gst_per: batchItem.gst_per,
        quantity: batchItem.quantity,
        expiry_date: batchItem.expiry_date,
        tax: calculateFunction(batchItem, "tax"),
        mrp: calculateFunction(batchItem, "mrp"),
        total: calculateFunction(batchItem, "total")
      };
      prodArr.push(obj);
    });
  });
  return prodArr;
}

export function lineItemsFormat(data: any) {
  let result: any[] = [];
  let itemsArr = [...data];
  itemsArr.forEach((item: any) => {
    let obj = {
      aggrementInfo: {},
      batchInfo: {batchNo: item.batch_no, gstPer: item.gst_per, expiryDate: item.expiry_date, availableQuantity: item.available_quantity},
      cancelRequestRaised: false,
      chargeHeadInfo: {},
      discountInfo: {
        discount: 0,
        discountType: DiscountType?.PERCENTAGE,
        isDiscountApplicable: true,
        discountRule:[]
      },
      group: {},
      inclusions: [],
      itemCode: item.item_code,
      itemDescription: "",
      itemId: item.itemId,
      itemName: item.item_name,
      itemType: "pharmacy",
      netValue: 0, // price + tax
      price: 0,
      quantity: 0,
      sponsershipAmount: 0,
      sponsershipInfo: {},
      status: "created",
      statusLog: [],
      subGroup: {},
      targetFacilityInfo: {},
      taxAmount: 0,
      taxAmounts: [],
      taxGroupInfo: {},
      taxAfterDiscount: 0,
      totalAfterDiscount: 0,
      unitPrice: item.ucp,
      mrp: item.mrp,
      priceAfterDiscount:0
    };
    result.push(obj);
  });
  return result;
}

export function convertIntoOrderObj(data: any, referredDoctor: any) {
  let obj = {
    agreementInfo: {},
    amountPaid: 0,
    billType: "",
    cancelInfo: {},
    capAppointmentId: "",
    changeLog: [],
    clientId: "",
    closedInfo: {},
    customerInfo: { ...data.customerInfo },
    customerToPay: 0,
    discountInfo: {},
    dueAmount: data.dueAmount,
    employerInfo: {},
    employerToPay: 0,
    facilityInfo: { ...data.facilityInfo },
    genericDocumentsUpload: [],
    invoiceBlobURL: "",
    invoiceInfo: {},
    isClosedOrderSentToAR: false,
    lineItems: data.lineItems,
    metaInfo: {},
    orderBillId: "",
    orderDisplayId: "",
    orderId: "",
    openInfo: {},
    orderType: "pharmacy",
    payments: [],
    postBillDiscount: 0,
    prescribedInfo: {},
    referralInfo: {},
    refundableAmount: 0,
    refundInfo: {},
    rejectInfo: {},
    status: "new",
    sourceOfAwareness: {},
    sponserInfo: {},
    supportedDocuments: [],
    taxAfterDiscount: 0,
    totalAfterDiscount: data.totalAfterDiscount,
    totalAmount: data.checkoutAmount,
    totalTaxAmounts: data.lineItems.reduce(
      (accm: any, item: any) => accm + item.taxAmount,
      0
    ),
    valueTransferInfo: {},
    visitDisplayId: "",
    visitId: "",
  };
  if (referredDoctor) {
    const docList: any = store.getState().pharmacyOrders.referralDoctors;
    let docData: any = Object.values(docList).find(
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
      referralTypeId: "Doctor",
    };
  }
  return obj;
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
      ucp: item.unitPrice,
      mrp: item.price,
    };
    lineItems.push(obj);
  });
  return { lineItems: lineItems, user: userData };
}

export function calculateFunction(value: any, type: string) {
  switch (type) {
    case "tax": {
      let count: number = 0;
      // Calculate tax amount (as a number, not string)
      let taxAmt: number = Number(value.ucp) * (Number(value.gst_per) / 100) * value.quantity;
      count += taxAmt;
      return count.toFixed(2); // return the tax amount rounded to 2 decimals
    }
    
    case "mrp": {
      let count: number = 0;
      // Calculate tax amount (as a number)
      count += (Number(value.ucp) * value.quantity);
      return count.toFixed(2); // return the MRP after subtracting the tax, rounded to 2 decimals
    }
    
    case "total": {
      let count: number = 0;
      // Calculate tax amount (as a number)
      let taxAmt: number = Number(value.ucp) * (Number(value.gst_per) / 100) * value.quantity;
      count += (taxAmt + (Number(value.ucp) * value.quantity));
      return count.toFixed(2); // return the total including tax, rounded to 2 decimals
    }    
    default:
      break;
  }
}
