import dayjs from "dayjs";
import moment from "moment";
import { store } from "../redux/store";
import PharmacyUsersService from "../services/pharmacyUsers.service";
import {
  ApprovalFlowTypes,
  MedexOrderStatus,
  MedexOrderType,
  DiscountType,
  DiscountStatus,
} from "../models/MedexOrder";
import referralService from "../services/referrals.service";
import PharmacyOrdersService from "../services/pharmacyOrders.service";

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

export const calculateAgeByDOB = (dob: any) => {
  // console.log("calculateAgeByDOB", moment(dob)?.format('DD/MM/YYYY'));
  if (dob == null || dob === undefined) {
    return;
  }
  let dobString: any;
  if (dob?.includes("/")) {
    dobString = dob;
  } else {
    dobString = moment(dob)?.format("DD/MM/YYYY");
  }

  const [day, months, years]: any = dobString?.split("/");

  const dobDate = new Date(years, months - 1, day);
  // debugger;
  let monthAge: any;
  let yearAge: any;
  let dateAge: any;

  let dobMoment = moment(dobDate, "YYYY-MM-DD");

  let today = moment(); // Today's date as a Moment.js object

  yearAge = today.diff(dobMoment, "years"); // Get years difference
  dobMoment.add(yearAge, "years"); // Adjust dobMoment by adding the years

  monthAge = today.diff(dobMoment, "months"); // Get remaining months difference
  dobMoment.add(monthAge, "months"); // Adjust dobMoment by adding the months

  dateAge = today.diff(dobMoment, "days");

  let ageParts = [];
  if (yearAge > 0) {
    ageParts.push(`${yearAge}Yrs`);
  }
  if (monthAge > 0 || (years > 0 && monthAge >= 0)) {
    ageParts.push(`${monthAge}Mths`);
  }
  if (dateAge > 0 || (monthAge > 0 && dateAge >= 0)) {
    ageParts.push(`${dateAge}Days`);
  }

  if (ageParts?.length === 0) {
    return "0 Days";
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

export function convertRegirstationDataToFormData(data: any): any {
  let userData: any = {
    title: data?.appUserInfo?.title || "",
    gender: data?.appUserInfo?.gender || "",
    babyParentName: "",
    firstName: data?.appUserInfo?.firstName || "",
    middleName: data?.appUserInfo?.middleName || "",
    lastName: data?.appUserInfo?.lastName || "",
    dateOfBirth: dayjs(data?.appUserInfo?.dob, "DD/MM/YYYY") || "",
    ageYear: data?.appUserInfo?.ageyear || 0,
    ageMonth: data?.appUserInfo?.ageMonth || 0,
    ageDay: data?.appUserInfo?.ageDay || 0,
    preferredLanguage: data?.appUserInfo?.preferredLanguaage || "English",
    mobileNumber: data?.appUserInfo?.mobileNumber || "",
    altMobileNumber: data?.appUserInfo?.altMobileNumber || "",
    email: data?.appUserInfo?.email || "",
    communicationMobileType:
      data?.appUserInfo?.communicationMobileType || "primary",
    tempLocation: data?.appUserInfo?.location || "",
    tempPincode: data?.appUserInfo?.temporaryAddress?.pincode || "",
    tempArea: data?.appUserInfo?.temporaryAddress?.area || "",
    tempCity: data?.appUserInfo?.temporaryAddress?.city || "",
    tempState: data?.appUserInfo?.temporaryAddress?.state || "",
    tempCountry: data?.appUserInfo?.temporaryAddress?.country || "",
    location: data?.appUserInfo?.location || "",
    pincode: data?.appUserInfo?.temporaryAddress?.pincode || "",
    area: data?.appUserInfo?.temporaryAddress?.area || "",
    city: data?.appUserInfo?.temporaryAddress?.city || "",
    state: data?.appUserInfo?.temporaryAddress?.state || "",
    country: data?.appUserInfo?.temporaryAddress?.country || "",
    isCurrentAddressPermanent:
      data?.appUserInfo?.isCurrentAddressPermanent || false,
    addressProof: data?.appUserInfo?.identificationDetails?.addressProof || "",
    identificationNumber:
      data?.appUserInfo?.identificationDetails?.identificationNumber || "",
    customerType:
      data?.appUserInfo?.identificationDetails?.customerType || ( data?.appUserInfo?.identificationDetails?.isCustomerInternational ? "international" : "domestic"),
    isCustomerVIP:
      data.appUserInfo?.identificationDetails?.isCustomerVip || false,
    isCustomerMLC:
      data.appUserInfo?.identificationDetails?.isCustomerMlc || false,
    passportNumber: data?.appUserInfo?.identificationDetails?.passportNumber || null,
    passportExpiryDate: dayjs(data?.appUserInfo?.identificationDetails?.passportExpiryDate, "YYYY-MM-DD") || null,
    passportAddress: data?.appUserInfo?.identificationDetails?.addressAsPerPassportNumber || null,
    passportRelatedDocuments: [],
    accompaniedBy: data?.appUserInfo?.identificationDetails?.accompaniedBy || null,
    policeBatchNumber: data?.appUserInfo?.identificationDetails?.policeBatchNumber || null,
    additionalInformation: data?.appUserInfo?.identificationDetails?.additionalIformation || null,
    mlcRelatedDocuments: [],
    vipRelatedDocuments: [],
    kinName: "",
    kinRelation: "",
    kinPhoneNumber: "",
    kinAddress: "",
    maritalStatus: null,
    occupation: null,
    incomeGroup: null,
    education: null,
    bloodGroup: data?.appUserInfo?.bloodGroup || "",
    workSector: null,
    sponsorName: data?.employerInfo?.employerName || null,
    insurance: null,
    employeeId: data?.employerInfo?.employeeId || null,
    documents: [],
    isConsentGiven: data?.appUserInfo?.isConsentGiven || false,
    profileUrl: data?.appUserInfo?.dp || "",
  };
  return userData;
}

export function convertFormDataToPayloadObj(data: any): any {
  let obj = {
    appId: "",
    appUserId:
      "",
    appUserDisplayId: "",
    appUserInfo: {
      title: data.title,
      mobileNumber: data.mobileNumber,
      firstName: data.firstName,
      lastName: data.lastName,
      middleName: data.middleName,
      fullName:  data.middleName.length > 0 ? `${data.title} ${data.firstName} ${data.middleName} ${data.lastName}` : `${data.title} ${data.firstName} ${data.lastName}`,
      age: data.ageYear,
      ageDay: data.ageDay,
      ageMonth: data.ageMonth,
      ageYear: data.ageYear,
      dobInEpoch: dayjs(data.dateOfBirth).valueOf(),
      ahllDobInEpoch: dayjs(data.dateOfBirth).valueOf(),
      gender: data.gender,
      email: data.email,
      dob: dayjs(data.dateOfBirth).toISOString(),
      bloodGroup: data.bloodGroup,
      citizenship:  data.customerType === "domestic" ? "Indian" : "",
      isCurrentAddressPermanent: data.isCurrentAddressPermanent,
      isConsentGiven: data.isConsentGiven,
      hideParmanentAddress: data.isCurrentAddressPermanent,
      addressChecked: data.isCurrentAddressPermanent,
      registrationType: "",
      isDateAuthentic: true,
      consentFormUrl: "",
      communication: {
        emailId: data.email,
        isEmailVerified: false,
      },
      dp: data.profileUrl,
      personalInfo: {
        caste: "",
      },
      identificationDetails: {
        aadharNumber: "",
        addressProof: data.addressProof,
        identificationNumber: data.identificationNumber,
        docsForInterationalCustomer: data.passportRelatedDocuments,
        isCustomerDomestic: data.customerType === "domestic" ? true : false,
        isCustomerInternational: data.customerType !== "domestic" ? true : false,
        isCustomerVip: data.isCustomerVIP,
        employeeNumberRequired: false,
        // addressChecked: true,
        isCustomerMlc: data.isCustomerMLC,
        docsForMlcCustomer: data.mlcRelatedDocuments,
        docsForVipCustomer: data.vipRelatedDocuments,
      },
      temporaryAddress: {
        address: data.tempLocation.length > 0 ? `${data.tempLocation} ${data.tempArea} ${data.tempCity} ${data.tempState} ${data.tempCountry} ${data.tempPincode}` : `${data.tempArea} ${data.tempCity} ${data.tempState} ${data.tempCountry} ${data.tempPincode}`,
        location: data.tempLocation,
        area: data.tempArea,
        city: data.tempCity,
        state: data.tempState,
        country: data.tempCountry,
        pincode: data.tempPincode,
      },
      permanentAddress: {
        address: data.location.length > 0 ? `${data.location} ${data.area} ${data.city} ${data.state} ${data.country} ${data.pincode}` : `${data.area} ${data.city} ${data.state} ${data.country} ${data.pincode}`,
        location: data.location,
        area: data.area,
        city: data.city,
        state: data.state,
        country: data.country,
        pincode: data.pincode,
      },
      fdeFeedback: [],
    },
    changeLog: [],
    employerInfo: {
      employerName: data.sponsorName,
      employerId: data.sponsorId,
      documents: data.documents,
    },
    facilities: [null],
    medexUID: "",
    prismUHID: "",
    registrationInfo: {
      registrationFeeStatus: "COLLECTED",
      registrationFeeRequired: true,
      registrationFee: 99,
    }}
  };
export const getDetailedAgeFromEpoch = (dobInEpoch: number): string => {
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
      facilities: [
        ...item.facilities
      ],
      metaInfo: {
        ...item.metaInfo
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

export function lineItemsFormat(data: any) {
  let result: any[] = [];
  if (data) {
    let itemsArr = [...data];
    itemsArr.forEach((item: any) => {
      let obj = {
        batchInfo: {
          availableQuantity: item?.available_quantity || 0,
          batchNo: item?.batch_no || "",
          cgst: item?.igst > 0 ? item?.gst_per/2 : item?.cgst,
          expiryDate: item?.expiry_date || "",
          igst: 0,
          gstPer: Number(item?.gst_per) || 0,
          mrp: item?.mrp || 0,
          sgst: item?.igst > 0 ? item?.gst_per/2 : item?.sgst,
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

export async function convertIntoOrderObj(data: any, referredDoctor?: any, careCenterInfo?: any) {
  let obj = {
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
    totalTaxAmounts: roundToTwo(
      data.lineItems.reduce((accm: any, item: any) => accm + item.taxAmount, 0)
    ),
    valueTransferInfo: {},
  };
  if (referredDoctor && Object.keys(referredDoctor).length > 0) {
    const doctorInfo: any = await referralService.listReferrals(
      referredDoctor.label
    );
    const resourceDocs: any = await referralService.listDoctors(referredDoctor.label);
    let docReferrals = convertResourceDocToReferrals(resourceDocs.data.data);
    let docList = doctorInfo?.data?.referrals || [];
    docList = [...docReferrals, ...docList]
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
  }
  // let activeDiscount = store.getState()?.pharmacyOrders?.activeDiscount;
  // if (Object.keys(activeDiscount).length > 0) {
  //   let activeItem = data.lineItems.find((item: any) => {
  //     if (item.discountInfo.isDiscountApplicable) {
  //       return true;
  //     }
  //   });
  //   obj.discountInfo = {
  //     ...activeDiscount,
  //     discountInfo: {
  //       discountType: activeItem.discountInfo.discountType,
  //       discount: activeItem.discountInfo.discount,
  //     },
  //     discountStatus: activeDiscount.discountStatus
  //       ? activeDiscount.discountStatus
  //       : activeDiscount.isApprovalRequired
  //       ? DiscountStatus.pending
  //       : DiscountStatus.canProceed,
  //     isApprovalRequired: activeDiscount.isApprovalRequired,
  //     isDocumentsRequired: false,
  //     planId: activeDiscount.planId,
  //     planName: activeDiscount.planName,
  //     planCategory: activeDiscount.planCategory,
  //   };
  // } else {
  //   obj.discountInfo = {};
  // }
  return obj;
}

export async function compareOrderInfo(activeOrder: any) {
  try {
    const pharmacyOrdersService = new PharmacyOrdersService();
    let orderInfo: any = await pharmacyOrdersService.getOrders({ orderId: activeOrder.orderId });
    if (activeOrder.metaInfo.updatedAt !== orderInfo.metaInfo.updatedAt) {
      throw new Error("Invalid Operation. Reload and try again.");
    }
  } catch (error: any) {
    console.error(error);
    throw new Error("Invalid Operation.");
  }
};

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
  return parseFloat(value.toFixed(2));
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
      resolve({ width: img.width, height: img.height });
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

export function calculateAgeInDays(inputDate: any) {
  if (inputDate) {
    // Parse the input date in DD/MM/YYYY format
    const birthDate = dayjs(inputDate, "DD/MM/YYYY");

    // Get the current date
    const currentDate = dayjs();

    // Calculate the difference
    const years = currentDate.diff(birthDate, "year");
    const months = currentDate.diff(birthDate.add(years, "years"), "month");
    const days = currentDate.diff(
      birthDate.add(years, "years").add(months, "months"),
      "day"
    );

    // Return the age as an object
    return {
      ageYear: years,
      ageMonth: months,
      ageDay: days,
    };
  } else {
    return false;
  }
}

export const calculateDateOfBirth = (
  years: number,
  months: number,
  days: number
) => {
  const today = dayjs();
  const dob = today
    .subtract(years, "year")
    .subtract(months, "month")
    .subtract(days, "day");
  return dob;
};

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
    default:
      return undefined;
  }
}