import moment from "moment";
import { useEffect } from "react";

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
  // debugger;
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
