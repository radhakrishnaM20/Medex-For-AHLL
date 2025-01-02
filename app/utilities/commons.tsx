import moment from "moment";
import { useEffect } from "react";

export const safeArrayValue = (value: any) => value?.length && !!value;

// export const dobInEpochToAge = (epoch: number) => {
//     const today = moment();
//     return today.diff(moment(epoch * 1000), "year");
// }

export const calculateAge = (epoch: any) => {
  // debugger;
  // Convert the epoch timestamp to a Moment object in the local time zone
  const dob = moment.unix(epoch).local(); // Moment object in local time zone

  // Get today's date in the local time zone
  const today = moment().local(); // Current date in local time zone

  // Calculate the difference using moment.duration()
  const duration = moment.duration(today.diff(dob));

  // Get the years, months, and days
  const years = duration.years();
  const months = duration.months();
  const days = duration.days();

  let ageParts = [];

  if (years > 0) {
    ageParts.push(`${years}Yrs`);
  }
  if (months >= 0) {
    ageParts.push(`${months}Mths`);
  }
  if (days >= 0) {
    ageParts.push(`${days}Days`);
  }

  // If ageParts is empty, it means the age is 0 days
  if (ageParts.length === 0) {
    return "0 Days";
  }

  return ageParts.join(" ");
}

export const calculateAge = (epoch: any) => {
  // debugger;
  // Convert the epoch timestamp to a Moment object in the local time zone
  const dob = moment.unix(epoch).local(); // Moment object in local time zone

  // Get today's date in the local time zone
  const today = moment().local(); // Current date in local time zone

  // Calculate the difference using moment.duration()
  const duration = moment.duration(today.diff(dob));

  // Get the years, months, and days
  const years = duration.years();
  const months = duration.months();
  const days = duration.days();

  let ageParts = [];

  if (years > 0) {
    ageParts.push(`${years}Yrs`);
  }
  if (months >= 0) {
    ageParts.push(`${months}Mths`);
  }
  if (days >= 0) {
    ageParts.push(`${days}Days`);
  }

  // If ageParts is empty, it means the age is 0 days
  if (ageParts.length === 0) {
    return "0 Days";
  }

  return ageParts.join(" ");
}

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
