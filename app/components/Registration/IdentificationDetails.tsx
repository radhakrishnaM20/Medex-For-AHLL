import React from 'react';
import { useForm, Controller } from "react-hook-form";
import { Combobox } from "@headlessui/react";
import classNames from 'classnames';
import { PaperClipIcon } from "@heroicons/react/outline";
import Loader from "../Billing/Loader";


const IdentificationDetails = ({
    addressValidation,
    showIdentificationNumber,
    addressCheck, identificatioinNumber,
    noIdDisabled,
    addressValue,
    aadharValidationMessage,
    aadharProofValidation,
    dLValidationMessage,
    drivingLicense,
    panCardValidationMessage,
    panCardValidation,
    passportValidationMessage,
    passportValidation,
    rationCardMessage,
    voterIdValidationMessage,
    voterIdValidation,
    rationCardValidation,
    setDomesticCustomerFun,
    isCustomerDomestic,
    customerIsInterational,
    isCustomerInternational,
    customerIsMlc,
    isCustomerMlc,
    VipCustomer,
    isCustomerVip,
    ValidatePassportForNri,
    passportValidationMessageForNri,
    docsUrlForInternationalCustomerType,
    deleteDocForInternationalCustomerType,
    uploadDocumentsForInternationalCustomerType,
    docsUrlForMlcCustomerType,
    deleteDocForMlcCustomerType,
    uploadDocumentsForMlcCustomerType,
    loading,
    docsUrlForVipCustomerType,
    deleteDocForVipCustomerType,
    uploadDocumentsForVipCustomerType }: any) => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();


    return (
        <div>
            <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
                <div className="md:grid md:grid-cols-3 md:gap-6">
                    <div className="md:col-span-1 lg:-mt-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">
                            IDENTIFICATION DETAILS
                        </h3>
                    </div>
                    <div className="space-y-6 md:col-span-3 md:mt-0">
                        <div className="md:col-span-1 md:mt-0">
                            <div className="grid grid-cols-9 gap-x-20 -mt-3">
                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="addressProof"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Address Proof
                                        <span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <select
                                                {...field}
                                                id="AddressProof"
                                                name="AddressProof"
                                                autoComplete="AddressProof"
                                                placeholder="Address Proof"
                                                onChangeCapture={(e) => addressValidation(e)}
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-500 text-sm placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            >
                                                <option hidden className="pl-20">
                                                    SELECT
                                                </option>
                                                <option
                                                    value="No ID Proof Available"
                                                    style={{ marginLeft: "20px" }}
                                                >
                                                    No ID Proof Available
                                                </option>
                                                <option
                                                    value="Aadhar Number"
                                                    style={{ marginLeft: "20px" }}
                                                >
                                                    Aadhar Number
                                                </option>
                                                <option
                                                    value="Driving License"
                                                    style={{ marginLeft: "20px" }}
                                                >
                                                    Driving License
                                                </option>
                                                <option
                                                    value="Pan Card"
                                                    style={{ marginLeft: "20px" }}
                                                >
                                                    Pan Card
                                                </option>
                                                <option
                                                    value="Passport"
                                                    style={{ marginLeft: "20px" }}
                                                >
                                                    Passport
                                                </option>
                                                <option
                                                    value="Ration Card"
                                                    style={{ marginLeft: "20px" }}
                                                >
                                                    Ration Card
                                                </option>
                                                <option
                                                    value="Voter ID"
                                                    style={{ marginLeft: "20px" }}
                                                >
                                                    Voter ID
                                                </option>
                                            </select>
                                        )}
                                        name="addressProof"
                                        control={control}
                                        rules={{ required: true }}
                                    />
                                    {errors.addressProof &&
                                        errors.addressProof.type === "required" && (
                                            <p role="alert" className="text-red-500 text-xs pt-1">
                                                Address Proof is required
                                            </p>
                                        )}
                                </div>
                                {showIdentificationNumber === false ? (
                                    <>
                                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                            <label
                                                htmlFor="identificationNumber"
                                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                            >
                                                Identification Number
                                            </label>
                                            <Controller
                                                render={({ field }) => (
                                                    <input
                                                        {...field}
                                                        type="text"
                                                        name="IdentificationNumber"
                                                        id="IdentificationNumber"
                                                        value={identificatioinNumber}
                                                        disabled={noIdDisabled}
                                                        placeholder="Identification Number"
                                                        onChangeCapture={(e) => addressCheck(e)}
                                                        autoComplete="IdentificationNumber"
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                    />
                                                )}
                                                name="IdentificationNumber"

                                                // placeholder="Identification Number"
                                                // onChangeCapture={(e) => addressCheck(e)}
                                                // autoComplete="IdentificationNumber"
                                                // className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {addressValue == "Aadhar Number" ? (
                                                <div className="flex">
                                                    <div
                                                        className={
                                                            aadharValidationMessage ==
                                                                "Valid Aadhar Number"
                                                                ? "w-3/4 pt-2  text-green-600 text-xs text"
                                                                : "w-3/4 pt-2  text-red-500 text-xs text"
                                                        }
                                                    >
                                                        {aadharValidationMessage}
                                                    </div>
                                                    <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                                        {aadharProofValidation}
                                                    </div>
                                                </div>
                                            ) : null}
                                            {addressValue == "Driving License" ? (
                                                <div className="flex">
                                                    <div
                                                        className={
                                                            dLValidationMessage ==
                                                                "Valid Driving Licence Formate"
                                                                ? "w-3/4 pt-2  text-green-600 text-xs text"
                                                                : "w-3/4 pt-2  text-red-500 text-xs text"
                                                        }
                                                    >
                                                        {dLValidationMessage}
                                                    </div>
                                                    <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                                        {drivingLicense}
                                                    </div>
                                                </div>
                                            ) : null}
                                            {addressValue == "Pan Card" ? (
                                                <div className="flex">
                                                    <div
                                                        className={
                                                            panCardValidationMessage ==
                                                                "Valid Pan Card Formate"
                                                                ? "w-3/4 pt-2  text-green-600 text-xs text"
                                                                : "w-3/4 pt-2  text-red-500 text-xs text"
                                                        }
                                                    >
                                                        {panCardValidationMessage}
                                                    </div>
                                                    <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                                        {panCardValidation}
                                                    </div>
                                                </div>
                                            ) : null}
                                            {addressValue == "Passport" ? (
                                                <div className="flex">
                                                    <div
                                                        className={
                                                            passportValidationMessage ==
                                                                "Valid Passport Format"
                                                                ? "w-3/4 pt-2  text-green-600 text-xs text"
                                                                : "w-3/4 pt-2  text-red-500 text-xs text"
                                                        }
                                                    >
                                                        {passportValidationMessage}
                                                    </div>
                                                    <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                                        {passportValidation}
                                                    </div>
                                                </div>
                                            ) : null}
                                            {addressValue == "Ration Card" ? (
                                                <div className="flex">
                                                    <div
                                                        className={
                                                            rationCardMessage ==
                                                                "Valid Ration Card Format"
                                                                ? "w-3/4 pt-2  text-green-600 text-xs text"
                                                                : "w-3/4 pt-2  text-red-500 text-xs text"
                                                        }
                                                    >
                                                        {rationCardMessage}
                                                    </div>
                                                    <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                                        {rationCardValidation}
                                                    </div>
                                                </div>
                                            ) : null}
                                            {addressValue == "Voter ID" ? (
                                                <div className="flex">
                                                    <div
                                                        className={
                                                            voterIdValidationMessage ==
                                                                "Valid Voter Id Format"
                                                                ? "w-3/4 pt-2  text-green-600 text-xs text"
                                                                : "w-3/4 pt-2  text-red-500 text-xs text"
                                                        }
                                                    >
                                                        {voterIdValidationMessage}
                                                    </div>
                                                    <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                                        {voterIdValidation}
                                                    </div>
                                                </div>
                                            ) : null}
                                        </div>
                                    </>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  TYPE OF CUSTOMER
                </h3>
              </div>
              <div className="space-y-6 md:col-span-3 md:mt-0 -mb-6">
                <div className="mb-2 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                    <div className="flex items-center">
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="domestic"
                            name="domestic"
                            type="radio"
                            onClick={(e: any) => setDomesticCustomerFun(e)}
                            value={field.value}
                            checked={isCustomerDomestic}
                            className="pb-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        )}
                        name="domestic"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.domestic &&
                        errors.domestic.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Type of Customer is required
                          </p>
                        )}
                      <label
                        htmlFor="domestic"
                        className="ml-4 block text-sm font-medium text-gray-700"
                      >
                        Domestic
                      </label>
                    </div>
                    <div className="flex items-center">
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="internationalCustomer"
                            name="internationalCustomer"
                            type="radio"
                            onClick={(e) => customerIsInterational(e)}
                            value={field.value}
                            checked={isCustomerInternational}
                            className="pb-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        )}
                        name="internationalCustomer"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.internationalCustomer &&
                        errors.internationalCustomer.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Type of Customer is required
                          </p>
                        )}
                      <label
                        htmlFor="internationalCustomer"
                        className="ml-4 block text-sm font-medium text-gray-700"
                      >
                        International/NRI
                      </label>
                    </div>
                    <div></div>
                    <div>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="mlc"
                            type="checkBox"
                            name="mlc"
                            onClick={customerIsMlc}
                            autoComplete="mlc"
                            checked={isCustomerMlc}
                            //pattern="^[a-zA-Z]+$"
                            placeholder="MLC"
                            className="cursor-pointer h-3 w-3"
                          />
                        )}
                        name="mlc"
                        control={control}
                        rules={{ required: false }}
                      />
                      <label
                        htmlFor="mlc"
                        className="ml-2 left-2 inline-block bg-white text-sm font-medium text-gray-900"
                      >
                        MLC
                      </label>
                    </div>
                    <div className="flex items-center">
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="vip"
                            type="checkBox"
                            name="vip"
                            autoComplete="vip"
                            onClick={VipCustomer}
                            checked={isCustomerVip}
                            //pattern="^[a-zA-Z]+$"
                            placeholder="vip"
                            className="h-3 ml-24 w-3"
                          />
                        )}
                        name="vip"
                        control={control}
                        rules={{ required: false }}
                      />
                      <label
                        htmlFor="vip"
                        className="ml-2 left-2 inline-block bg-white text-sm font-medium text-gray-900"
                      >
                        VIP
                      </label>
                    </div>
                  </div>
                  {isCustomerInternational ? (
                    <>
                      <div className="mt-6 space-y-6 md:col-span-3 ">
                        <div className="mt-6 ml-4 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="flex items-center"></div>
                            <div className="flex items-center"></div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 space-y-6 md:col-span-3 ">
                        <div className="mt-4 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-4">
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="passportNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Passport Number
                                <span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="passportNumber"
                                    type="text"
                                    maxLength={30}
                                    name="passportNumber"
                                    autoComplete="passportNumber"
                                    onChangeCapture={(e) =>
                                      ValidatePassportForNri(e)
                                    }
                                    value={field.value}
                                    //pattern="^[a-zA-Z]+$"
                                    placeholder="Passport Number"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="passportNumber"
                                control={control}
                                rules={{ required: true }}
                              />
                              {
                                <div className="text-red-500 pt-1 text-sm">
                                  <div>
                                    <div
                                      className={
                                        passportValidationMessageForNri ==
                                          "Valid Passport Format"
                                          ? "text-green-600 text-xs text"
                                          : "text-red-500 text-xs text"
                                      }
                                    >
                                      {passportValidationMessageForNri}
                                    </div>
                                  </div>
                                </div>
                              }
                              {errors.passportNumber &&
                                errors.passportNumber.type === "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-xs"
                                  >
                                    Passport Number is required
                                  </p>
                                )}
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="passportExpiryDate"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Passport Expiry Date
                                <span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="passportExpiryDate"
                                    type="date"
                                    min={new Date().toISOString().split("T")[0]}
                                    name="passportExpiryDate"
                                    //pattern="^[a-zA-Z]+$"
                                    autoComplete="passportExpiryDate"
                                    value={field.value}
                                    placeholder="Passport Expiry Date"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="passportExpiryDate"
                                control={control}
                                rules={{ required: true }}
                              />
                              {errors.passportExpiryDate &&
                                errors.passportExpiryDate.type ===
                                "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-xs pt-1"
                                  >
                                    Passport Expiry Date is required
                                  </p>
                                )}
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="addressAsPerPassportNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Address as per Passport
                                <span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="addressAsPerPassportNumber"
                                    type="text"
                                    maxLength={150}
                                    name="addressAsPerPassportNumber"
                                    autoComplete="addressAsPerPassportNumber"
                                    value={field.value}
                                    placeholder="Address as per Passport"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="addressAsPerPassportNumber"
                                control={control}
                                rules={{ required: true }}
                              />
                              {errors.addressAsPerPassportNumber &&
                                errors.addressAsPerPassportNumber.type ===
                                "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-xs pt-1"
                                  >
                                    Address is required
                                  </p>
                                )}
                            </div>
                            <div>
                              <div className="">
                                <div className="md:grid md:grid-cols-3 md:gap-6">
                                  <div className="mt-6 space-y-6 md:col-span-3">
                                    <div className="md:col-span-1">
                                      <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-8">
                                        <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                                          <label
                                            htmlFor="customerTypeDocumentName"
                                            className="absolute top-4 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                          >
                                            Document Name
                                          </label>
                                          <div className="pt-2 text-xs text-sky-500">
                                            {docsUrlForInternationalCustomerType?.[0]
                                              ?.url ? (
                                              <div className="flex">
                                                <div className="flex mt-4">
                                                  <PaperClipIcon
                                                    className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                    aria-hidden="true"
                                                  />
                                                  <a
                                                    href={
                                                      docsUrlForInternationalCustomerType?.[0]
                                                        ?.url
                                                    }
                                                    target="_blank"
                                                    rel="noreferrer"
                                                  >
                                                    {
                                                      docsUrlForInternationalCustomerType?.[0]
                                                        ?.name
                                                    }
                                                  </a>
                                                </div>
                                                <div className="ml-8 mt-1 text-black">
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth="1.5"
                                                    stroke="currentColor"
                                                    className="mt-3 w-6 h-6 cursor-pointer"
                                                    onClick={() =>
                                                      deleteDocForInternationalCustomerType(
                                                        docsUrlForInternationalCustomerType
                                                      )
                                                    }
                                                  >
                                                    <path
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                                    />
                                                  </svg>
                                                </div>
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                        <div className="col-span-6 sm:col-span-3 lg:ml-[10.5rem]">
                                          {
                                            <label className="mt-1 pl-2 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-80 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                              <svg
                                                className=" h-6"
                                                fill="currentColor"
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 20"
                                              >
                                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                              </svg>
                                              <span className="pl-2 pt-1 text-xs">
                                                Add Documents for International
                                                Customer
                                              </span>
                                              <input
                                                type="file"
                                                className="hidden"
                                                onChange={(e) =>
                                                  uploadDocumentsForInternationalCustomerType(
                                                    e
                                                  )
                                                }
                                              />
                                            </label>
                                          }
                                        </div>
                                       
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                  {isCustomerMlc ? (
                    <>
                      <div className="mt-5 space-y-6 md:col-span-3 ">
                        <div className="mt-5 mb-3 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="accompaniedBy"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Accompanied By
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="accompaniedBy"
                                    type="text"
                                    maxLength={50}
                                    name="accompaniedBy"
                                    autoComplete="accompaniedBy"
                                    pattern="^[a-zA-Z]+$"
                                    value={field.value}
                                    placeholder="Accompanied By"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="accompaniedBy"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>

                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="policeBatchNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Police batch number
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="policeBatchNumber"
                                    type="text"
                                    maxLength={50}
                                    name="policeBatchNumber"
                                    value={field.value}
                                    autoComplete="policeBatchNumber"
                                    placeholder="Police batch number"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="policeBatchNumber"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="additionalIformation"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Additional Information
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="additionalIformation"
                                    type="text"
                                    maxLength={150}
                                    name="additionalIformation"
                                    //pattern="^[a-zA-Z]+$"
                                    value={field.value}
                                    autoComplete="additionalIformation"
                                    placeholder="Additional Information"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="additionalIformation"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="md:grid md:grid-cols-3 md:gap-6">
                          <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                            <div className="mt-5 md:col-span-1 md:mt-0">
                              <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                                <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                                  <label
                                    htmlFor="customerTypeDocumentName"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                  >
                                    Document Name
                                  </label>
                                  <div className="text-xs text-sky-500">
                                    {docsUrlForMlcCustomerType?.[0]?.url ? (
                                      <div className="flex">
                                        <div className="flex mt-4">
                                          <PaperClipIcon
                                            className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                            aria-hidden="true"
                                          />
                                          <a
                                            href={
                                              docsUrlForMlcCustomerType?.[0]
                                                ?.url
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                          >
                                            {
                                              docsUrlForMlcCustomerType?.[0]
                                                ?.name
                                            }
                                          </a>
                                        </div>
                                        <div className="ml-8 mt-1 text-black">
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.5"
                                            stroke="currentColor"
                                            className="mt-3 w-6 h-6 cursor-pointer"
                                            onClick={() =>
                                              deleteDocForMlcCustomerType(
                                                docsUrlForMlcCustomerType
                                              )
                                            }
                                          >
                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                            />
                                          </svg>
                                        </div>
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                                <div className=" col-span-6 sm:col-span-3 -mt-4">
                                  {
                                    <label className="mt-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                      <svg
                                        className=" h-6"
                                        fill="currentColor"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                      >
                                        <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                      </svg>
                                      <span className="pl-2 pt-1 text-xs">
                                        Add Documents for MLC Customer
                                      </span>
                                      <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) =>
                                          uploadDocumentsForMlcCustomerType(e)
                                        }
                                      />
                                    </label>
                                  }
                                </div>
                                {loading ? (
                                  <div className="mb-8 ml-4">
                                    <Loader />
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                  {isCustomerVip ? (
                    <div className="md:grid md:grid-cols-3 md:gap-6">
                      <div className="mt-8 space-y-6 md:col-span-3">
                        <div className=" md:col-span-1">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                              <label
                                htmlFor="customerTypeDocumentName"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Document Name
                              </label>
                              <div className="text-xs text-sky-500">
                                {docsUrlForVipCustomerType?.[0]?.url ? (
                                  <div className="flex">
                                    <div className="flex mt-4">
                                      <PaperClipIcon
                                        className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                        aria-hidden="true"
                                      />
                                      <a
                                        href={
                                          docsUrlForVipCustomerType?.[0]?.url
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        {docsUrlForVipCustomerType?.[0]?.name}
                                      </a>
                                    </div>
                                    <div className="ml-8 mt-1 text-black">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.5"
                                        stroke="currentColor"
                                        className="mt-3 w-6 h-6 cursor-pointer"
                                        onClick={() =>
                                          deleteDocForVipCustomerType(
                                            docsUrlForVipCustomerType
                                          )
                                        }
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                            <div className=" col-span-6 sm:col-span-3 -mt-4">
                              {
                                <label className="mt-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                  <svg
                                    className=" h-6"
                                    fill="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                  </svg>
                                  <span className="pl-2 pt-1 text-xs">
                                    Add Documents for VIP Customer
                                  </span>
                                  <input
                                    type="file"
                                    className="hidden"
                                    onChange={(e) =>
                                      uploadDocumentsForVipCustomerType(e)
                                    }
                                  />
                                </label>
                              }
                            </div>
                            {loading ? (
                              <div className="mb-8 ml-4">
                                <Loader />
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
    );
}

export default IdentificationDetails;