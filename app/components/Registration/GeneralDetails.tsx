import React, { useState, useEffect } from 'react';
import { useForm, Controller } from "react-hook-form";

import { useRouter } from "next/router";
import sponsorsService from "../../services/sponsors.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import usersService from "../../services/users.service";
import { nanoid, customAlphabet } from "nanoid";
import moment from "moment";
import ordersService from "../../services/orders.service";

import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
let dateValue: any = new Date();
var birthDate: any;
const genders = ["Male", "Female", "Other"];

const GeneralDetails = () => {
    const router = useRouter();
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();
    const [salutionsTitles, setSalutionsTitles] = useState([]);
    const [prismUHID, setPrismUHID] = useState<any>("");
    const [nameValidation, setNameValidation] = useState("");
    const [schemaData, setSchemaData] = useState<any>({});
    const [ageDay, setAgeDay] = useState<any>();
    const [ageMonth, setAgeMonth] = useState<any>();
    const [ageYear, setAgeYear] = useState<any>();
    const [titleDataValue, setTitleDatavalue] = useState("");
    const [open, setOpen] = useState(false);
    const [isDateAuthentic, setIsDateAuthentic] = useState(false);
    const [alternateNumberValidationMessage, setAlternateNumberValidationMessage] = useState("");

    const [disabled, setDisabled] = useState(
        router?.query?.prismUHId ? true : false
      );
    const [userGender, setGender] = useState("");


    const getSalutationsFromPreference = async () => {
        const getScopes = await iamService.getPreferenceByPreferenceType(
          PREFERENCE_TYPES.SALUTATIONS
        );
        // const salutationsPreference = getScopes?.preferenceInfo.salutations;
        setSalutionsTitles(getScopes?.preferenceInfo.salutations?.sort((a: any, b: any) => a?.localeCompare(b)))
        console.log(getScopes, PREFERENCE_TYPES.SALUTATIONS, `getScopes ? `)
    
      };

      const NameValidation = (e: any) => {
        const regex = /^([^0-9]*)$/
        if (e.target.value === "" || regex.test(e.target.value)) {
          setNameValidation("");
        }
        else {
          setNameValidation("Numbers Not Allowed");
        }
      }

      const handleInputChange = (e: any, fieldName: string) => {
        const { value } = e.target;
        setSchemaData((prevSchemaData:any) => ({
          ...prevSchemaData,
          appUserInfo: {
            ...prevSchemaData.appUserInfo,
            [fieldName]: value
          }
        }));
      };

    useEffect(()=>{
        getSalutationsFromPreference();
    })

    const calculateAgeOfBaby = (dob: any) => {
        console.log("inside calculate ageofbaby")
        const now:any = new Date();
        const birthDate:any = new Date(dob);
    
        let monthsDiff = getDateDiffInMonths(birthDate, now);
        let years = Math.floor(monthsDiff / 12);
        let months = monthsDiff % 12;
    
        let days = now.getDate() - birthDate.getDate();
        if (days < 0) {
          const daysInLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
          days += daysInLastMonth;
          monthsDiff = monthsDiff;
        }
    
        if (monthsDiff <= 3 && days > 0) {
          days--;
        }
    
        switch (true) {
    
          case (monthsDiff <= 3):
    
            var oneDay = 1000 * 60 * 60 * 24;
            var diffInMilliseconds = Math.abs(now - birthDate);
            var diffInDays = Math.floor(diffInMilliseconds / oneDay);
            if (diffInDays <= 90) {
              days = diffInDays;
              months = 0;
            }
    
            break;
    
          case (monthsDiff > 3 && monthsDiff < 36):
            months = monthsDiff;
            years = 0;
            console.log(`${monthsDiff} months and ${days} days`);
            break;
          case (monthsDiff > 36 && years <= 3):
            const totalDays = Math.floor((now - birthDate) / (1000 * 60 * 60 * 24));
            const yearsInDays = years * 365;
            const remainingDays = totalDays - yearsInDays;
            months = Math.floor(remainingDays / 30);
            days = remainingDays % 30;
            console.log(`${years} years, ${Math.floor(remainingDays / 30)} months, ${remainingDays % 30} days`);
            break;
          case (monthsDiff > 36 && years > 3):
            console.log(`${years} years, ${months} months, ${days} days`);
            break;
    
    
        }
    
        console.log("dddddddyyyyyyyy", ageYear)
        console.log("ddddddddmmmmmmm", ageMonth)
        console.log("ddddddddddddddddd", ageDay)
        setAgeYear(years);
        setAgeMonth(months);
        setAgeDay(days);
      }

    const getAge = (dob: any) => {
        var currentDate = new Date(dob);
        console.log("currrentDate", currentDate.toLocaleDateString())
        console.log("curren", moment.unix(dob).format("DD/MM/YYYY"));
    
        if (dob == null || dob == '') {
          return false;
        }
        else {
          console.log("inside else part 11111");
          let nowEpoch = moment(new Date().toISOString().slice(0, 16)).unix();
          console.log("nowEpoch", nowEpoch)
          var DeathDateTime = moment(dob).unix();
          console.log(`moment.unix(dob).format("DD/MM/YYYY")`, moment.unix(DeathDateTime).format("DD/MM/YYYY"))
          // setDateVisible(DeathDateTime)
          let newDate = moment.unix(DeathDateTime).format("DD/MM/YYYY")
          console.log("DeathDate", newDate, nowEpoch < DeathDateTime)
    
          if (nowEpoch < DeathDateTime) {
            console.log("inside else if part 11111");
            var now = new Date();
            var currentYear = now.getFullYear();
            console.log("curreY", currentYear)
            var currentMonth = now.getMonth();
            console.log("currM", currentMonth)
            var currentDay = now.getDate();
            console.log("currD", currentDay)
    
            setAgeYear(() => currentYear)
            setAgeMonth(() => currentMonth)
            setAgeDay(() => currentDay);
            setTitleDatavalue("Future dates are not allowed");
            setOpen(true);
          }
          else {
            console.log("inside else elese part 1111");
            if (babyField) {
              console.log("inside babyfielddddd", babyField)
              calculateAgeOfBaby(dob);
            }
            else {
              console.log("inside else part")
              const now = new Date();
              const birthDate = new Date(dob);
    
              let monthsDiff = getDateDiffInMonths(birthDate, now);
              let years = Math.floor(monthsDiff / 12);
              let months = monthsDiff % 12;
    
              let days = now.getDate() - birthDate.getDate();
              if (days < 0) {
                const daysInLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
                days += daysInLastMonth;
                monthsDiff = monthsDiff - 1;
              }
    
              if (monthsDiff <= 3 && days > 0) {
                days--;
              }
              setAgeYear(years);
              setAgeMonth(months);
              setAgeDay(days);
            }
          }
        }
      }

      function getDateDiffInMonths(date1:any, date2:any) {
        const monthsDiff = (date2.getFullYear() - date1.getFullYear()) * 12 + (date2.getMonth() - date1.getMonth());
        if (date2.getDate() < date1.getDate()) {
          return monthsDiff - 1;
        }
        return monthsDiff;
      }

      const dateAuthentic = () => {
        setIsDateAuthentic(!isDateAuthentic);
        setAgeYear(0), setAgeMonth(0), setAgeDay(0)
      }

      const AgeValidationFun = (e: any) => {
        if (babyField) {
          e.target.value?.length >= 10 ? !ageYear ? '' : (ageYear <= 14 && ageMonth <= 12 && ageDay <= 30) ? ageYear : (setTitleDatavalue("Years should not be more then 15 or Future dates are not allowed"),
            setOpen(true), e.target.value = '', setAgeYear(0), setAgeMonth(0), setAgeDay(0)) : ''
        } else {
          e.target.value?.length >= 10 ? !ageYear ? '' : (ageYear <= 124 && ageMonth <= 12 && ageDay <= 364) ? ageYear : (setTitleDatavalue("Years should not be more then 125 or Future dates are not allowed"),
            setOpen(true), e.target.value = '', setAgeYear(0), setAgeMonth(0), setAgeDay(0)) : ''
        }
      }
      
      const CalculateDOBForYear = async (e: any) => {
    
        if (babyField) {
          (e.target.value) <= 15 ? (setAgeYear(e.target.value),
            e.target.value > 0 ? ((ageMonth > 11 ? setAgeMonth(0) : ageMonth), (ageDay > 31 ? setAgeDay(0) : ageDay)) : 0) : (setTitleDatavalue("Years should not be more then 15"),
              setOpen(true))
        }
        else {
          e.target.value <= 125 ? (setAgeYear(e.target.value),
            e.target.value > 0 ? ((ageMonth > 11 ? setAgeMonth(0) : ageMonth), (ageDay > 31 ? setAgeDay(0) : ageDay)) : 0) : (setTitleDatavalue("Years should not be more then 125"),
              setOpen(true))
        }
      }
    
      const CalculateDOBForMonth = (e: any) => {
        if (babyField) {
          if (e.target.value <= 36) {
            setAgeMonth(e.target.value)
            if (ageDay > 31) {
              setAgeDay(0);
            }
            if (ageYear > 0) {
              if (Number(ageYear) >= 15) {
                setAgeDay(0)
                setAgeMonth(0)
                setTitleDatavalue("Age should not be more then 15 Years"),
                  setOpen(true)
              }
              else {
                if (e.target.value < 12) {
                  setAgeMonth(e.target.value);
                  e.target.value <= 36 && ageDay <= 90 ? ageMonth : (setTitleDatavalue("All Combination of Month and Day should not exceed 3 year 3 month"),
                    setOpen(true))
                }
                else {
                  setAgeMonth(0)
                  setTitleDatavalue("month(s) should not be more then 11"),
                    setOpen(true)
                }
              }
            }
          }
          else {
            setTitleDatavalue("Months should not be more then 36"),
              setOpen(true)
          }
        } else {
          if (e.target.value <= 11) {
            setAgeMonth(e.target.value);
            if (ageYear <= 124 && e.target.value <= 12 && ageDay <= 31) {
              ageYear <= 124 && e.target.value <= 12 && ageDay <= 31 ? ageMonth : (setTitleDatavalue("All Combination of Year Month and Day should not excced 125 Year"),
                setOpen(true))
            } else if (ageYear <= 124 && e.target.value <= 12) {
              // setAgeMonth(0)
              setAgeDay(0)
              setTitleDatavalue("You cannot enter days value")
              setOpen(true)
    
            } else if (ageYear <= 125 && ageDay >= 0) {
              setAgeMonth(0)
              setAgeDay(0)
              setTitleDatavalue("You cannot enter day value")
              setOpen(true)
    
            }
            if (ageYear <= 124 && ageDay >= 31 && e.target.value >= 11) {
              // setAgeMonth(e.target.value)
              // setAgeDay(0)
              setTitleDatavalue("All Combination of Year Month and Day should not excced 125 Year")
              setOpen(true)
    
            }
          }
          else {
            setTitleDatavalue("Months should not be more then 11"),
              setOpen(true)
          }
        }
      }
    
      const CalculateDOBForDay = (e: any) => {
        setAgeDay(e.target.value)
        if (babyField ) {
          if (e.target.value <= 90) {
            if (ageYear > 0 || ageMonth > 0) {
              if (Number(ageYear) === 15) {
                setAgeDay(0)
                setAgeMonth(0)
                setTitleDatavalue("Age should not be more then 15 Years"),
                  setOpen(true)
              }
              else {
                if (e.target.value <= 30) {
                  setAgeDay(e.target.value)
                  if (ageMonth <= 36 && e.target.value <= 90) {
                    ageMonth <= 36 && e.target.value <= 90 ? ageDay : (setTitleDatavalue("All Combination of Month and Day should not exceed 3 year 3 month"),
                      setOpen(true), setAgeDay(0))
                  }
                }
                else {
                  setTitleDatavalue("Day(s) should not be more then 30"),
                    setOpen(true)
                }
              }
    
            }
            else {
              setAgeDay(e.target.value)
              if (ageMonth <= 36 && e.target.value <= 90) {
                ageMonth <= 36 && e.target.value <= 90 ? ageDay : (setTitleDatavalue("All Combination of Month and Day should not exceed 3 year 3 month"),
                  setOpen(true), setAgeDay(0))
              }
            }
    
          } else {
            setAgeDay(0)
            setTitleDatavalue("Days should not be more then 90"),
              setOpen(true)
          }
        }
        else {
          if (e.target.value <= 30) {
            console.log(e.target.value, 'value of day')
            console.log(ageYear, ageMonth, e.target.value, 'month year value')
            setAgeDay(e.target.value)
            if (ageYear <= 124 && ageMonth <= 11 && e.target.value <= 31) {
              ageYear <= 124 && ageMonth <= 11 && e.target.value <= 31 ? ageDay : (setTitleDatavalue("All Combination of Year Month and Day should not excced 125 Year"),
                setOpen(true), setAgeDay(0))
            } else if (ageYear <= 124 && ageMonth <= 12 && e.target.value >= 0) {
              setAgeMonth(0)
              setAgeDay(0)
              setTitleDatavalue("You cannot enter day value")
              setOpen(true)
    
            } else if (ageYear >= 125 && ageMonth >= 0 && e.target.value >= 0) {
              setTitleDatavalue("All Combination of Year month and days greater than or equal to 125 years")
              setOpen(true)
              setAgeDay(0)
    
            }
          } else {
            setAgeDay(0)
            setTitleDatavalue("Days should not be more then 31"),
              setOpen(true)
          }
        }
      }

      const getValidMobileNumber = () => {
        var regex = /^[0-9]*$/;
        let isValid = regex.test(router?.query?.userPhoneNumber
          ? router?.query?.userPhoneNumber
          : schemaData?.appUserInfo?.mobileNumber);
        if (isValid === true) {
          return router?.query?.userPhoneNumber
            ? router?.query?.userPhoneNumber
            : schemaData?.appUserInfo?.mobileNumber
        } else {
        //   getValidUHIDNumber()
        }
      }

      const MobileNumberValidation = (e: any) => {
        const regex = /^[0-9\b]+$/;
        if (e.target.value === "" || regex.test(e.target.value)) {
          setAlternateNumberValidationMessage("");
        }
        else {
          setAlternateNumberValidationMessage("Please Enter only Numbers");
        }
      }

    return (
        <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid mt-8 md:grid-cols-3 md:gap-2">
                <div className="md:col-span-1 lg:-mt-6">
                    <h3 className="text-lg pb-2 font-medium leading-6 text-gray-900">
                        GENERAL DETAILS
                    </h3>
                </div>
                <div className="space-y-6 md:col-span-3">
                    <div className="md:col-span-1">
                        <div className="rounded-md h-8 col-span-6 sm:col-span-3 border-gray-300 px-3 focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <div className="flex">
                                <div className="flex-initial">
                                    <label
                                        htmlFor="uhid"
                                        className="block text-s font-medium text-blue-500"
                                    >
                                        Prism UHID
                                    </label>
                                </div>
                                <div className="flex-initial pl-2 w-40">
                                    <input
                                        type="text"
                                        name="uhid"
                                        id="uhid"
                                        className=" block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm opacity-60 "
                                        placeholder="Prism UHID"
                                        // value={prismUHID}
                                        disabled
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            {/* title */}
                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="title"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                    Title
                                    <span className="text-red-700">*</span>
                                </label>
                                {console.log("inside baby")}
                                <Controller
                                    render={({ field }) => (
                                        <select
                                            {...field}
                                            id="title"
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        //  onChangeCapture={(e) => setGenderRadioButton(e)}
                                        >
                                            <option hidden>Select</option>
                                            {salutionsTitles?.map((title: any, idx: any) => (
                                                <option key={idx} value={title} style={{ marginLeft: "20px" }}>
                                                    {title}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                    name="title"
                                    control={control}
                                    rules={{ required: true }}
                                />
                                {errors.title && errors.title.type === "required" && (
                                    <p role="alert" className="text-red-500 text-xs pt-1">
                                        Title is required
                                    </p>
                                )}
                            </div>
                            <div className="col-span-6 sm:col-span-3">
                                <label className="text-base font-semibold text-gray-900">
                                    Gender<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <fieldset className="mt-2">
                                            <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                                                {genders.map((gender) => (
                                                    <div
                                                        key={gender}
                                                        className="flex items-center"
                                                    >
                                                        <input
                                                            {...field}
                                                            id={gender}
                                                            type="radio"
                                                            radioGroup="a"
                                                            // defaultChecked={gender === schemaData?.appUserInfo?.gender}
                                                             checked={gender === userGender}
                                                            className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                            onChange={(e: any) => {
                                                                // setGeneralDetails({
                                                                //     ...generalDetails,
                                                                //     gender: e.target.value,
                                                                // });
                                                                setGender(e.target.value);
                                                                field.onChange(e.target.value);
                                                            }}
                                                            value={gender}
                                                            name={gender}
                                                        />

                                                        <label
                                                            htmlFor={gender}
                                                            className="ml-3 block text-sm font-medium text-gray-700 capitalize"
                                                        >
                                                            {gender}
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>
                                        </fieldset>
                                    )}
                                    name="gender"
                                    control={control}
                                    rules={{ required: false }}
                                />
                                {
                                    errors.gender &&
                                    errors.gender.type === "required" && (
                                        <p
                                            role="alert"
                                            className="text-red-500 text-xs pt-1"
                                        >
                                            Gender is required
                                        </p>
                                    )}
                            </div>
                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="BabyOf"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                >
                                    Baby's parent Name<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            name="babyOf"
                                            pattern="^[a-zA-Z' ]*$"
                                            maxLength={50}
                                            // disabled={disabled}
                                             onChangeCapture={(e) => NameValidation(e)}
                                            id="babyOf"
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            placeholder="Baby Of"
                                        />
                                    )}
                                    name="babyOf"
                                    control={control}
                                    rules={{ required: true }}
                                />
                                {errors.babyOf && errors.babyOf.type === "required" && (
                                    <p role="alert" className="text-red-500 text-xs pt-1">
                                        This field is required
                                    </p>
                                )}
                                {<div className="text-red-500 pt-3 text-sm">
                                    {nameValidation}
                                </div>}
                            </div>

                            {/* first name */}
                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="firstName"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                    First Name
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            name="firstName"
                                            maxLength={50}
                                            // disabled={disabled}
                                            onInput={(e) =>   handleInputChange(e, 'firstName')}                                            pattern="^[a-zA-Z' ]*$"
                                            onChangeCapture={(e) => NameValidation(e)}                                            // onInput={(e) => getPatientName(e)}
                                            id="firstName"
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            placeholder="First Name"
                                        />
                                    )}
                                    name="firstName"
                                    control={control}
                                    rules={{ required: false }}
                                />
                                {<div className="text-red-500 text-sm">
                                {nameValidation}
                                </div>}
                            </div>
                            <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="middleName"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                    Middle Name
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            name="middleName"
                                            pattern="^[a-zA-Z' ]*$"
                                            maxLength={50}
                                            id="middleName"
                                            // disabled={disabled}
                                            onChangeCapture={(e) => NameValidation(e)}
                                             onInput={(e) =>   handleInputChange(e, 'middleName')}
                                            // onChange={(e) => {
                                            //   setGeneralDetails({
                                            //     ...generalDetails,
                                            //     middleName: e.target.value,
                                            //   });
                                            //   field.onChange(e.target.value);
                                            // }}
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            placeholder="Middle Name"
                                            value={field?.value}
                                        />
                                    )}
                                    name="middleName"
                                    control={control}
                                    rules={{ required: false }}
                                />
                                {<div className="text-red-500 text-sm">
                                    {nameValidation}
                                </div>}
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="lastName"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                    Last Name
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            pattern="^[a-zA-Z' ]*$"
                                            maxLength={50}
                                            name="lastName"
                                            id="lastName"
                                            // disabled={disabled}
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            placeholder="Last Name"
                                            onChangeCapture={(e) => NameValidation(e)}
                                            onInput={(e) =>   handleInputChange(e, 'lastName')}                                        />
                                    )}
                                    name="lastName"
                                    control={control}
                                    rules={{ required: false }}
                                />
                                {<div className="text-red-500 text-sm">
                                    {nameValidation}
                                </div>}
                            </div>


                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <div className="flex justify-between w-full">
                                    <div className="flex-col">
                                        <label
                                            htmlFor="date-of-birth"
                                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                        >
                                            Date of Birth
                                            <span className="text-red-700">*</span>
                                        </label>
                                        {console.log("inside baby if", dateValue)}
                                        <Controller
                                            render={({ field }) => {
                                                console.log(field.value, typeof (field.value), 'field .value')
                                                return (
                                                    <input
                                                        {...field}
                                                        type="date"
                                                        name="dobInEpoch"
                                                        max={new Date().toISOString().split("T")[0]}

                                                        // pattern="DD-MM-YYYY"
                                                        //    disabled={disabled }
                                                        id="dateEnd"
                                                        onChangeCapture={(e:any) => {
                                                                getAge(e.target.value)
                                                        //            setIsDateAuthentic(true),
                                                        //            setGeneralDetails({
                                                        //                ...generalDetails,
                                                        //                dob: e.target.value,
                                                        //                dobInEpoch: moment(
                                                        //                    e.target.value
                                                        //                ).unix(),
                                                        //            })
                                                           }}
                                                        // defaultValue={dateValue}
                                                        value={typeof (field.value) === "string" ? field.value : dateValue}
                                                        //    onBlur={(e) => AgeValidationFun(e)}
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                    />
                                                )
                                            }}
                                            name="dobInEpoch"
                                            control={control}
                                            rules={{ required: true }}
                                        />
                                        {errors.dobInEpoch &&
                                            errors.dobInEpoch.type === "required" && (
                                                <p
                                                    role="alert"
                                                    className="text-red-500 text-xs pt-1"
                                                >
                                                    Date of Birth is required
                                                </p>
                                            )}
                                    </div>
                                    <div className="flex-col">
                                        <input className="ml-4 -mt-2"
                                                onClick={() => { dateAuthentic() }} 
                                                checked={isDateAuthentic} 
                                            type="checkbox"
                                        // disabled={disabled}
                                        />

                                    </div>
                                </div>
                            </div>

                            <div className="relative col-span-6 h-8 sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                                <div className="grid grid-cols-3 gap-6">
                                    {/* age */}
                                    <div className="flex -ml-3">
                                        <div className="col-span-6 sm:col-span-6 w-40">
                                            <label
                                                htmlFor="age"
                                                className="absolute -top-1 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                            >
                                                Years<span className="text-red-700">*</span>
                                            </label>
                                            <Controller
                                                render={({ field }) => (
                                                    <input
                                                        {...field}
                                                        type="text"
                                                        name="age"
                                                        maxLength={3}
                                                        placeholder="Age is years"
                                                        // disabled={(disabled }
                                                        // max={new Date()}
                                                        id="age"
                                                         onChange={(e) => { CalculateDOBForYear(e) }}
                                                        className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                     value={!ageYear ? '' : ageYear}

                                                    />
                                                )}
                                                name="age"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {errors.age && errors.age.type === "required" && (
                                                <p
                                                    role="alert"
                                                    className="text-red-500 text-xs pt-1"
                                                >
                                                    Year is required
                                                </p>
                                            )}
                                        </div>
                                        <div className="w-40 col-span-6 sm:col-span-6 w-30">
                                            <label
                                                htmlFor="age"
                                                className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                            >
                                                Months<span className="text-red-700">*</span>
                                            </label>
                                            <Controller
                                                render={({ field }) => (
                                                    <div className="flex">
                                                        <input
                                                            {...field}
                                                            type="text"
                                                            placeholder="Age in Months"
                                                            name="age"
                                                            // disabled={disabled}
                                                             onChange={(e) => {CalculateDOBForMonth(e)}}
                                                            id="age"
                                                            className="block w-24	 placeholder:text-xs ml-2 border-gray-300 h-8 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                                                         value={!ageMonth ? '' : ageMonth}
                                                        />
                                                    </div>
                                                )}
                                                name="age"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {errors.age && errors.age.type === "required" && (
                                                <p
                                                    role="alert"
                                                    className="text-red-500 text-xs pt-1"
                                                >
                                                    Month is required
                                                </p>
                                            )}
                                        </div>
                                        <div className="w-40 col-span-6 sm:col-span-6 w-24">
                                            <label
                                                htmlFor="age"
                                                className="absolute -top-1 ml-2 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                            >
                                                Days<span className="text-red-700">*</span>
                                            </label>
                                            <Controller
                                                render={({ field }) => (
                                                    <div className="flex">
                                                        <input
                                                            {...field}
                                                            type="text"
                                                            // disabled={disabled }
                                                            name="age"
                                                            maxLength={2}
                                                            placeholder="Age in Days"

                                                            onChange={(e) => {
                                                                CalculateDOBForDay(e)
                                                            }}
                                                            id="age"
                                                            className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                                                         value={!ageDay ? '' : ageDay}
                                                        />
                                                    </div>
                                                )}
                                                name="age"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {errors.age && errors.age.type === "required" && (
                                                <p
                                                    role="alert"
                                                    className="text-red-500 text-xs pt-1"
                                                >
                                                    Day is required
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <div className="grid grid-cols-3 gap-6">
                                    <div className="col-span-6 sm:col-span-4">
                                        <label
                                            htmlFor="preferredLanguage"
                                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                        >
                                            Preferred Language
                                        </label>
                                        <Controller
                                            render={({ field }) => (
                                                <select
                                                    {...field}
                                                    id="preferredLanguage"
                                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                >
                                                    <option hidden>Select Language</option>
                                                    <option value="English" style={{ marginLeft: "20px" }}>English</option>
                                                    <option value="Hindi" style={{ marginLeft: "20px" }}>Hindi</option>
                                                    <option value="Telugu" style={{ marginLeft: "20px" }}>Telugu</option>
                                                </select>
                                            )}
                                            name="preferredLanguage"
                                            control={control}
                                            rules={{ required: false }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="mobileNumber"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                    Mobile Number<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            maxLength={10}
                                            required
                                            //pattern="^[0-9]+$"
                                            pattern="[1-9]{1}[0-9]{9}"
                                            name="mobileNumber"
                                            // disabled={disabled}
                                            id="mobileNumber"
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            placeholder="Mobile Number"
                                         value={getValidMobileNumber()}
                                        />
                                    )}
                                    name="mobileNumber"
                                    control={control}
                                    rules={{ required: false }}
                                />
                                {errors.mobileNumber &&
                                    errors.mobileNumber.type === "required" && (
                                        <p role="alert" className="text-red-500 text-xs pt-1">
                                            Mobile Number is required
                                        </p>
                                    )}
                            </div>
                            <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="mobileNumber"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                    Alternate Mobile Number
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            name="mobileNumber"
                                            pattern="^[0-9]+$"
                                            id="mobileNumber"
                                            maxLength={10}
                                            autoComplete="mobileNumber"
                                            placeholder="Mobile Number"
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                         onChange={(e) => {
                                             MobileNumberValidation(e)
                                        //         setGeneralDetails({
                                        //             ...generalDetails,
                                        //             altMobileNumber: e.target.value,
                                        //         });
                                             field.onChange(e.target.value);
                                         }}
                                        />
                                    )}
                                    name="altMobileNumber"
                                    control={control}
                                    rules={{ required: false }}
                                />
                                {<div className="text-red-500 pt-3 text-sm">
                                    {/* {alternateNumberValidationMessage} */}
                                </div>}
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                <label
                                    htmlFor="email-address"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                    Email address
                                </label>
                                <Controller
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            name="email-address"
                                            pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                            id="email-address"
                                            autoComplete="email"
                                            maxLength={75}
                                            placeholder="Email"
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        // onChange={(e) => {
                                        //     setGeneralDetails({
                                        //         ...generalDetails,
                                        //         communication: { emailId: e.target.value },
                                        //     });
                                        //     field.onChange(e.target.value);
                                        // }}
                                        />
                                    )}
                                    name="emailId"
                                    control={control}
                                    rules={{ required: false }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
};



export default GeneralDetails;