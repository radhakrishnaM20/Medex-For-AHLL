import dayjs from "dayjs";
import moment from "moment";
import { useEffect } from "react";

export const safeArrayValue = (value: any) => value?.length && !!value;

// export const dobInEpochToAge = (epoch: number) => {
//     const today = moment();
//     return today.diff(moment(epoch * 1000), "year");
// }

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
  debugger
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
