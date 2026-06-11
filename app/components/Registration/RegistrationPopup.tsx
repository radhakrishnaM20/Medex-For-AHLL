import React from "react";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";

const RegistrationPopup = (schemaData: any) => {
  // function convertToDateOfBirth(dateString: any) {
  //     const date = new Date(dateString);

  //     // if (isNaN(date)) {
  //     //   throw new Error("Invalid date string");
  //     // }

  //     const day = date.getDate();
  //     const month = date.getMonth() + 1;
  //     const year = date.getFullYear();

  //     const dateOfBirth = `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`;
  //     return dateOfBirth;
  // }


  function calculateAge(days:any,months:any,years:any): string {
   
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

    // If ageParts is empty, it means the age is 0 days
    if (ageParts.length === 0) {
      return "0 Days";
    }

    return ageParts.join(" ");
  }

  function calculateAge1(epoch: any) {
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

  function epochToDate(epoch: any) {
    // Convert the epoch time to a JavaScript Date object
    const date = moment.unix(epoch).local();
    // Extract the day, month, and year from the Date object
    // const date = moment.unix(epoch); // Convert epoch time to Moment object

    // Extract the day, month, and year
    const day = date.format("DD"); // Day of the month with 2 digits
    const month = date.format("MM"); // Month as 2-digit number
    const year = date.format("YYYY"); // Full year

    // Format the date as DD/MM/YYYY
    return `${day}/${month}/${year}`;
  }

  // console.log(schemaData?.schemaData?.appUserInfo, "bg-surface  text-lg")
  return (
    <div className="py-6">
      <div className="p-4 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
        User Details:-
      </div>
      <br></br>
      <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
        <div className="text-start text-md font-medium text-gray-500">
          Title:
        </div>
        <div className="text-start text-md text-gray-900">
          {schemaData?.schemaData?.appUserInfo?.title}
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          Gender:
        </div>
        <div className="text-start text-md text-gray-900 underline inline-flex">
          {schemaData?.schemaData?.appUserInfo?.gender}
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          First Name:
        </div>
        <div className="text-start text-md text-gray-900 underline inline-flex">
          {schemaData?.schemaData?.appUserInfo?.firstName}
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          Last Name:
        </div>
        <div className="text-start text-md text-gray-900 underline inline-flex">
          {schemaData?.schemaData?.appUserInfo?.lastName}
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          Date of Birth:
        </div>
        <div className="text-start text-md text-gray-900 underline inline-flex">
          {epochToDate(schemaData?.schemaData?.appUserInfo?.dobInEpoch)}
        </div>
        <div className="text-start text-md font-medium text-gray-500">Age:</div>
        <div className="text-start text-md text-gray-900 underline inline-flex">
          {
            calculateAge(schemaData?.schemaData?.appUserInfo?.ageDay,schemaData?.schemaData?.appUserInfo?.ageMonth,schemaData?.schemaData?.appUserInfo?.ageYear)
          }
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          Contact Info:
        </div>
        <div className="text-start text-md text-gray-900">
          {schemaData?.schemaData?.appUserInfo?.mobileNumber}
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          Email:
        </div>
        <div className="text-start text-md text-gray-900 underline inline-flex">
          {schemaData?.schemaData?.appUserInfo?.email}
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          Abha Number:
        </div>
        <div className="text-start text-md text-gray-900">
          {schemaData?.schemaData?.abhaNumber||"--"}
        </div>
        <div className="text-start text-md font-medium text-gray-500">
          Abha Address:
        </div>
        <div className="text-start text-md text-gray-900">
          {schemaData?.schemaData?.abhaAddress||"--"}
        </div>
      </div>
      <div className="text-center text-lg font-medium text-red-500">
        Do you want to proceed with the User Details
      </div>
    </div>
  );
};

export default RegistrationPopup;
